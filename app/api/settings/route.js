import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const settings = await prisma.systemSetting.findMany()
    
    const settingsObject = {}
    settings.forEach(setting => {
      settingsObject[setting.key] = setting.value
    })
    
    // Get tariffs from database or use defaults
    const tariffs = await prisma.tariff.findMany({
      orderBy: { minUnits: 'asc' }
    })
    
    let tariffData = []
    if (tariffs.length > 0) {
      tariffData = tariffs.map(t => ({
        min: t.minUnits,
        max: t.maxUnits,
        rate: t.ratePerUnit
      }))
    } else {
      // Default tariffs if none exist
      tariffData = [
        { min: 0, max: 50, rate: 1.50 },
        { min: 51, max: 100, rate: 2.00 },
        { min: 101, max: 200, rate: 2.50 },
        { min: 201, max: 999999, rate: 3.00 }
      ]
    }
    
    return NextResponse.json({ 
      success: true, 
      data: {
        company: {
          name: settingsObject.company_name || 'Water Utility Company',
          email: settingsObject.company_email || 'support@waterbill.com',
          phone: settingsObject.company_phone || '+1-800-123-4567',
          address: settingsObject.company_address || '',
          website: settingsObject.company_website || ''
        },
        tariffs: tariffData,
        billing: {
          dueDays: parseInt(settingsObject.bill_due_days) || 15,
          latePenalty: parseFloat(settingsObject.late_penalty_rate) || 5,
          taxRate: parseFloat(settingsObject.tax_rate) || 10,
          sewerRate: parseFloat(settingsObject.sewer_rate) || 0.5
        },
        notifications: {
          emailEnabled: settingsObject.email_enabled === 'true',
          smsEnabled: settingsObject.sms_enabled === 'true',
          dueReminder: settingsObject.due_reminder === 'true',
          paymentConfirmation: settingsObject.payment_confirmation === 'true'
        }
      }
    })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const settings = await request.json()
    
    // Save company settings
    await prisma.systemSetting.upsert({
      where: { key: 'company_name' },
      update: { value: settings.company.name },
      create: { key: 'company_name', value: settings.company.name }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'company_email' },
      update: { value: settings.company.email },
      create: { key: 'company_email', value: settings.company.email }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'company_phone' },
      update: { value: settings.company.phone },
      create: { key: 'company_phone', value: settings.company.phone }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'company_address' },
      update: { value: settings.company.address },
      create: { key: 'company_address', value: settings.company.address }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'company_website' },
      update: { value: settings.company.website },
      create: { key: 'company_website', value: settings.company.website }
    })
    
    // Save billing settings
    await prisma.systemSetting.upsert({
      where: { key: 'bill_due_days' },
      update: { value: settings.billing.dueDays.toString() },
      create: { key: 'bill_due_days', value: settings.billing.dueDays.toString() }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'late_penalty_rate' },
      update: { value: settings.billing.latePenalty.toString() },
      create: { key: 'late_penalty_rate', value: settings.billing.latePenalty.toString() }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'tax_rate' },
      update: { value: settings.billing.taxRate.toString() },
      create: { key: 'tax_rate', value: settings.billing.taxRate.toString() }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'sewer_rate' },
      update: { value: settings.billing.sewerRate.toString() },
      create: { key: 'sewer_rate', value: settings.billing.sewerRate.toString() }
    })
    
    // Save notification settings
    await prisma.systemSetting.upsert({
      where: { key: 'email_enabled' },
      update: { value: settings.notifications.emailEnabled.toString() },
      create: { key: 'email_enabled', value: settings.notifications.emailEnabled.toString() }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'sms_enabled' },
      update: { value: settings.notifications.smsEnabled.toString() },
      create: { key: 'sms_enabled', value: settings.notifications.smsEnabled.toString() }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'due_reminder' },
      update: { value: settings.notifications.dueReminder.toString() },
      create: { key: 'due_reminder', value: settings.notifications.dueReminder.toString() }
    })
    
    await prisma.systemSetting.upsert({
      where: { key: 'payment_confirmation' },
      update: { value: settings.notifications.paymentConfirmation.toString() },
      create: { key: 'payment_confirmation', value: settings.notifications.paymentConfirmation.toString() }
    })
    
    // Save tariffs if provided
    if (settings.tariffs && Array.isArray(settings.tariffs)) {
      // Delete existing tariffs
      await prisma.tariff.deleteMany({})
      
      // Create new tariffs
      for (const tariff of settings.tariffs) {
        await prisma.tariff.create({
          data: {
            minUnits: tariff.min,
            maxUnits: tariff.max,
            ratePerUnit: tariff.rate,
            sewerRate: settings.billing.sewerRate || 0.5,
            taxRate: settings.billing.taxRate || 10,
            effectiveFrom: new Date(),
            isActive: true
          }
        })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Settings saved successfully' 
    })
  } catch (error) {
    console.error('Error saving settings:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}