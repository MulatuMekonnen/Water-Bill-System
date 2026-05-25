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
    
    const { month, year } = await request.json()
    
    if (!month || !year) {
      return NextResponse.json(
        { success: false, message: 'Month and year are required' },
        { status: 400 }
      )
    }
    
    // Check if bills already exist for this period
    const existingBills = await prisma.bill.findMany({
      where: {
        month: month,
        year: year
      }
    })
    
    if (existingBills.length > 0) {
      return NextResponse.json(
        { success: false, message: `Bills for ${month}/${year} already exist. Delete existing bills first.` },
        { status: 400 }
      )
    }
    
    // Get all customers
    const customers = await prisma.customer.findMany({
      include: {
        user: true,
        meterReadings: {
          orderBy: { readingDate: 'desc' },
          take: 2
        }
      }
    })
    
    // Get tariff rates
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
    const latePenalty = parseFloat(settingsObject.late_penalty_rate) || 5
    
    let generatedCount = 0
    const bills = []
    
    // Calculate due date (15th of next month)
    const dueDate = new Date(year, month, 15)
    
    // Generate bill for each customer
    for (const customer of customers) {
      // Get latest meter reading
      const latestReading = customer.meterReadings[0]
      
      if (!latestReading) {
        console.log(`No meter reading found for customer ${customer.user.name}, skipping...`)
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
      const penalties = 0 // No penalty for new bills
      const totalAmount = subtotal + taxes + penalties
      
      // Create bill
      const bill = await prisma.bill.create({
        data: {
          customerId: customer.id,
          meterReadingId: latestReading.id,
          month: month,
          year: year,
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
          userId: customer.userId,
          title: 'New Bill Generated',
          message: `Your water bill for ${month}/${year} has been generated. Amount: $${totalAmount.toFixed(2)}. Due date: ${dueDate.toLocaleDateString()}`,
          type: 'BILL_GENERATED',
          isRead: false
        }
      })
    }
    
    return NextResponse.json({
      success: true,
      message: `${generatedCount} bills generated successfully`,
      count: generatedCount,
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

// Optional: DELETE endpoint to clear bills for a period
export async function DELETE(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const month = parseInt(searchParams.get('month'))
    const year = parseInt(searchParams.get('year'))
    
    if (!month || !year) {
      return NextResponse.json(
        { success: false, message: 'Month and year are required' },
        { status: 400 }
      )
    }
    
    const deleted = await prisma.bill.deleteMany({
      where: {
        month: month,
        year: year
      }
    })
    
    return NextResponse.json({
      success: true,
      message: `${deleted.count} bills deleted successfully`,
      count: deleted.count
    })
    
  } catch (error) {
    console.error('Error deleting bills:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}