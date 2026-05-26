import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    console.log('Received request body:', body)
    
    const { month, year } = body
    
    // Validate month and year
    if (!month || !year) {
      return NextResponse.json(
        { success: false, message: 'Month and year are required' },
        { status: 400 }
      )
    }
    
    const monthNum = parseInt(month)
    const yearNum = parseInt(year)
    
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      return NextResponse.json(
        { success: false, message: 'Invalid month. Must be between 1 and 12' },
        { status: 400 }
      )
    }
    
    if (isNaN(yearNum) || yearNum < 2000 || yearNum > 2100) {
      return NextResponse.json(
        { success: false, message: 'Invalid year' },
        { status: 400 }
      )
    }
    
    // Check if bills already exist for this period
    const existingBills = await prisma.bill.findMany({
      where: {
        month: monthNum,
        year: yearNum
      }
    })
    
    if (existingBills.length > 0) {
      return NextResponse.json(
        { success: false, message: `Bills for ${monthNum}/${yearNum} already exist. ${existingBills.length} bills found.` },
        { status: 400 }
      )
    }
    
    // Get all customers with their latest meter readings
    const customers = await prisma.customer.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        meterReadings: {
          orderBy: { readingDate: 'desc' },
          take: 1
        }
      }
    })
    
    console.log(`Found ${customers.length} customers`)
    
    // Get active tariff
    const tariffs = await prisma.tariff.findMany({
      where: { isActive: true },
      orderBy: { minUnits: 'asc' }
    })
    
    // Get system settings
    const settings = await prisma.systemSetting.findMany()
    const settingsObject = {}
    settings.forEach(setting => {
      settingsObject[setting.key] = setting.value
    })
    
    const sewerRate = parseFloat(settingsObject.sewer_rate) || 0.5
    const taxRate = parseFloat(settingsObject.tax_rate) || 10
    
    let generatedCount = 0
    let skippedCount = 0
    const bills = []
    
    // Calculate due date (15th of next month)
    let dueDate = new Date(yearNum, monthNum, 15)
    if (dueDate < new Date()) {
      dueDate = new Date(yearNum, monthNum + 1, 15)
    }
    
    // Generate bill for each customer
    for (const customer of customers) {
      // Get latest meter reading
      const latestReading = customer.meterReadings[0]
      
      if (!latestReading) {
        console.log(`No meter reading found for customer ${customer.user?.name || customer.id}, skipping...`)
        skippedCount++
        continue
      }
      
      if (!latestReading.currentReading || latestReading.currentReading === 0) {
        console.log(`Invalid meter reading for customer ${customer.user?.name}, skipping...`)
        skippedCount++
        continue
      }
      
      // Get tariff rate based on consumption
      let ratePerUnit = tariffs[0]?.ratePerUnit || 2.5
      for (const tariff of tariffs) {
        if (latestReading.consumption >= tariff.minUnits && 
            (!tariff.maxUnits || latestReading.consumption <= tariff.maxUnits)) {
          ratePerUnit = tariff.ratePerUnit
          break
        }
      }
      
      // Calculate bill amounts
      const waterCharges = latestReading.consumption * ratePerUnit
      const sewerCharges = latestReading.consumption * sewerRate
      const subtotal = waterCharges + sewerCharges
      const taxes = subtotal * (taxRate / 100)
      const penalties = 0
      const totalAmount = subtotal + taxes + penalties
      
      try {
        // Create bill
        const bill = await prisma.bill.create({
          data: {
            customerId: customer.id,
            meterReadingId: latestReading.id,
            month: monthNum,
            year: yearNum,
            dueDate: dueDate,
            waterCharges: waterCharges,
            sewerCharges: sewerCharges,
            taxes: taxes,
            penalties: penalties,
            totalAmount: totalAmount,
            status: 'UNPAID',
            generatedAt: new Date()
          }
        })
        
        bills.push(bill)
        generatedCount++
        
        // Create notification for customer
        await prisma.notification.create({
          data: {
            userId: customer.user.id,
            title: 'New Bill Generated',
            message: `Your water bill for ${monthNum}/${yearNum} has been generated. Amount: $${totalAmount.toFixed(2)}. Due date: ${dueDate.toLocaleDateString()}`,
            type: 'BILL_GENERATED',
            isRead: false
          }
        })
        
        console.log(`Bill generated for ${customer.user.name}: $${totalAmount.toFixed(2)}`)
      } catch (err) {
        console.error(`Error creating bill for customer ${customer.id}:`, err)
      }
    }
    
    const message = `${generatedCount} bills generated successfully${skippedCount > 0 ? `, ${skippedCount} customers skipped (no meter readings)` : ''}`
    
    return NextResponse.json({
      success: true,
      message: message,
      count: generatedCount,
      skipped: skippedCount,
      bills: bills
    })
    
  } catch (error) {
    console.error('Error generating bills:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}