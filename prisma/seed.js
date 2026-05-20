const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data (optional - be careful in production)
  console.log('Clearing existing data...')
  await prisma.payment.deleteMany()
  await prisma.bill.deleteMany()
  await prisma.meterReading.deleteMany()
  await prisma.complaint.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.tariff.deleteMany()
  await prisma.systemSetting.deleteMany()
  await prisma.officer.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.user.deleteMany()
  console.log('✅ Existing data cleared')

  // Hash passwords
  const adminPassword = await bcrypt.hash('admin123', 10)
  const officerPassword = await bcrypt.hash('officer123', 10)
  const customerPassword = await bcrypt.hash('customer123', 10)

  // ============================================
  // 1. CREATE USERS
  // ============================================
  console.log('\n📝 Creating users...')

  // Super Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      email: 'admin@waterbill.com',
      password: adminPassword,
      phone: '+1234567890',
      role: 'SUPER_ADMIN',
      isActive: true
    }
  })
  console.log(`✓ Super Admin created: ${admin.email}`)

  // Water Officer 1
  const officer1 = await prisma.user.create({
    data: {
      name: 'John Smith',
      email: 'officer@waterbill.com',
      password: officerPassword,
      phone: '+1987654321',
      role: 'OFFICER',
      isActive: true
    }
  })
  console.log(`✓ Water Officer 1 created: ${officer1.email}`)

  // Water Officer 2
  const officer2 = await prisma.user.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah.officer@waterbill.com',
      password: officerPassword,
      phone: '+1122334455',
      role: 'OFFICER',
      isActive: true
    }
  })
  console.log(`✓ Water Officer 2 created: ${officer2.email}`)

  // Customer 1
  const customer1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'customer@example.com',
      password: customerPassword,
      phone: '+15551234567',
      role: 'CUSTOMER',
      isActive: true
    }
  })
  console.log(`✓ Customer 1 created: ${customer1.email}`)

  // Customer 2
  const customer2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      password: customerPassword,
      phone: '+15559876543',
      role: 'CUSTOMER',
      isActive: true
    }
  })
  console.log(`✓ Customer 2 created: ${customer2.email}`)

  // Customer 3
  const customer3 = await prisma.user.create({
    data: {
      name: 'Robert Brown',
      email: 'robert.brown@example.com',
      password: customerPassword,
      phone: '+15551112222',
      role: 'CUSTOMER',
      isActive: true
    }
  })
  console.log(`✓ Customer 3 created: ${customer3.email}`)

  // Customer 4
  const customer4 = await prisma.user.create({
    data: {
      name: 'Emily Davis',
      email: 'emily.davis@example.com',
      password: customerPassword,
      phone: '+15553334444',
      role: 'CUSTOMER',
      isActive: true
    }
  })
  console.log(`✓ Customer 4 created: ${customer4.email}`)

  // Customer 5 (Inactive for testing)
  const customer5 = await prisma.user.create({
    data: {
      name: 'Michael Wilson',
      email: 'michael.wilson@example.com',
      password: customerPassword,
      phone: '+15555556666',
      role: 'CUSTOMER',
      isActive: false
    }
  })
  console.log(`✓ Customer 5 created (inactive): ${customer5.email}`)

  // ============================================
  // 2. CREATE OFFICER PROFILES
  // ============================================
  console.log('\n👮 Creating officer profiles...')

  await prisma.officer.create({
    data: {
      userId: officer1.id,
      employeeId: 'EMP001',
      department: 'Billing Department'
    }
  })
  console.log('✓ Officer profile 1 created')

  await prisma.officer.create({
    data: {
      userId: officer2.id,
      employeeId: 'EMP002',
      department: 'Meter Reading Department'
    }
  })
  console.log('✓ Officer profile 2 created')

  // ============================================
  // 3. CREATE CUSTOMER PROFILES
  // ============================================
  console.log('\n🏠 Creating customer profiles...')

  const now = Date.now()

  const customer1Profile = await prisma.customer.create({
    data: {
      userId: customer1.id,
      meterNumber: `MTR${now}001`,
      houseNumber: '123',
      address: '123 Main Street, Downtown, City 10001',
      accountNumber: `ACC${now}001`,
      connectionDate: new Date('2023-01-15')
    }
  })
  console.log(`✓ Customer profile 1 created - Meter: ${customer1Profile.meterNumber}`)

  const customer2Profile = await prisma.customer.create({
    data: {
      userId: customer2.id,
      meterNumber: `MTR${now}002`,
      houseNumber: '456',
      address: '456 Oak Avenue, Westside, City 10002',
      accountNumber: `ACC${now}002`,
      connectionDate: new Date('2023-03-20')
    }
  })
  console.log(`✓ Customer profile 2 created - Meter: ${customer2Profile.meterNumber}`)

  const customer3Profile = await prisma.customer.create({
    data: {
      userId: customer3.id,
      meterNumber: `MTR${now}003`,
      houseNumber: '789',
      address: '789 Pine Road, North End, City 10003',
      accountNumber: `ACC${now}003`,
      connectionDate: new Date('2023-06-10')
    }
  })
  console.log(`✓ Customer profile 3 created - Meter: ${customer3Profile.meterNumber}`)

  const customer4Profile = await prisma.customer.create({
    data: {
      userId: customer4.id,
      meterNumber: `MTR${now}004`,
      houseNumber: '321',
      address: '321 Elm Street, South Side, City 10004',
      accountNumber: `ACC${now}004`,
      connectionDate: new Date('2023-09-05')
    }
  })
  console.log(`✓ Customer profile 4 created - Meter: ${customer4Profile.meterNumber}`)

  const customer5Profile = await prisma.customer.create({
    data: {
      userId: customer5.id,
      meterNumber: `MTR${now}005`,
      houseNumber: '654',
      address: '654 Maple Drive, East End, City 10005',
      accountNumber: `ACC${now}005`,
      connectionDate: new Date('2023-11-30')
    }
  })
  console.log(`✓ Customer profile 5 created - Meter: ${customer5Profile.meterNumber}`)

  // ============================================
  // 4. CREATE METER READINGS
  // ============================================
  console.log('\n📊 Creating meter readings...')

  // Customer 1 readings (Last 6 months)
  const readings1 = [
    { previous: 0, current: 120, consumption: 120, date: new Date(2024, 0, 15) },
    { previous: 120, current: 245, consumption: 125, date: new Date(2024, 1, 15) },
    { previous: 245, current: 370, consumption: 125, date: new Date(2024, 2, 15) },
    { previous: 370, current: 500, consumption: 130, date: new Date(2024, 3, 15) },
    { previous: 500, current: 625, consumption: 125, date: new Date(2024, 4, 15) },
    { previous: 625, current: 755, consumption: 130, date: new Date(2024, 5, 15) }
  ]

  for (const reading of readings1) {
    await prisma.meterReading.create({
      data: {
        customerId: customer1Profile.id,
        previousReading: reading.previous,
        currentReading: reading.current,
        consumption: reading.consumption,
        readingDate: reading.date,
        status: 'APPROVED',
        officerId: officer1.id
      }
    })
  }
  console.log('✓ Meter readings created for Customer 1')

  // Customer 2 readings
  const readings2 = [
    { previous: 0, current: 85, consumption: 85, date: new Date(2024, 0, 20) },
    { previous: 85, current: 175, consumption: 90, date: new Date(2024, 1, 20) },
    { previous: 175, current: 260, consumption: 85, date: new Date(2024, 2, 20) },
    { previous: 260, current: 350, consumption: 90, date: new Date(2024, 3, 20) },
    { previous: 350, current: 440, consumption: 90, date: new Date(2024, 4, 20) },
    { previous: 440, current: 535, consumption: 95, date: new Date(2024, 5, 20) }
  ]

  for (const reading of readings2) {
    await prisma.meterReading.create({
      data: {
        customerId: customer2Profile.id,
        previousReading: reading.previous,
        currentReading: reading.current,
        consumption: reading.consumption,
        readingDate: reading.date,
        status: 'APPROVED',
        officerId: officer2.id
      }
    })
  }
  console.log('✓ Meter readings created for Customer 2')

  // Customer 3 readings
  const readings3 = [
    { previous: 0, current: 200, consumption: 200, date: new Date(2024, 0, 10) },
    { previous: 200, current: 410, consumption: 210, date: new Date(2024, 1, 10) },
    { previous: 410, current: 630, consumption: 220, date: new Date(2024, 2, 10) },
    { previous: 630, current: 850, consumption: 220, date: new Date(2024, 3, 10) },
    { previous: 850, current: 1080, consumption: 230, date: new Date(2024, 4, 10) }
  ]

  for (const reading of readings3) {
    await prisma.meterReading.create({
      data: {
        customerId: customer3Profile.id,
        previousReading: reading.previous,
        currentReading: reading.current,
        consumption: reading.consumption,
        readingDate: reading.date,
        status: 'APPROVED',
        officerId: officer1.id
      }
    })
  }
  console.log('✓ Meter readings created for Customer 3')

  // ============================================
  // 5. CREATE BILLS
  // ============================================
  console.log('\n💰 Creating bills...')

  // Get tariff rates
  const tariff = await prisma.tariff.findFirst()
  
  // Bill calculation function
  function calculateBill(consumption, isOverdue = false) {
    const ratePerUnit = tariff?.ratePerUnit || 2.5
    const sewerRate = tariff?.sewerRate || 0.5
    const taxRate = tariff?.taxRate || 0.1
    const penaltyRate = isOverdue ? 0.05 : 0
    
    const waterCharges = consumption * ratePerUnit
    const sewerCharges = consumption * sewerRate
    const subtotal = waterCharges + sewerCharges
    const taxes = subtotal * taxRate
    const penalties = isOverdue ? subtotal * penaltyRate : 0
    const totalAmount = subtotal + taxes + penalties
    
    return { waterCharges, sewerCharges, taxes, penalties, totalAmount }
  }

  // Get all meter readings
  const allReadings = await prisma.meterReading.findMany({
    include: { customer: true }
  })

  // Create bills for each reading
  for (const reading of allReadings) {
    const billData = calculateBill(reading.consumption, false)
    
    await prisma.bill.create({
      data: {
        customerId: reading.customerId,
        meterReadingId: reading.id,
        month: reading.readingDate.getMonth() + 1,
        year: reading.readingDate.getFullYear(),
        dueDate: new Date(reading.readingDate.getFullYear(), reading.readingDate.getMonth() + 1, 15),
        waterCharges: billData.waterCharges,
        sewerCharges: billData.sewerCharges,
        taxes: billData.taxes,
        penalties: billData.penalties,
        totalAmount: billData.totalAmount,
        status: 'UNPAID',
        generatedAt: reading.readingDate
      }
    })
  }
  console.log(`✓ ${allReadings.length} bills created`)

  // Create some paid bills
  const bills = await prisma.bill.findMany()
  for (let i = 0; i < Math.min(3, bills.length); i++) {
    await prisma.bill.update({
      where: { id: bills[i].id },
      data: { status: 'PAID' }
    })
  }
  console.log('✓ Some bills marked as paid')

  // ============================================
  // 6. CREATE PAYMENTS
  // ============================================
  console.log('\n💳 Creating payments...')

  const paidBills = await prisma.bill.findMany({
    where: { status: 'PAID' },
    include: { customer: true }
  })

  const paymentMethods = ['CASH', 'BANK', 'MOBILE_MONEY', 'ONLINE']

  for (const bill of paidBills) {
    await prisma.payment.create({
      data: {
        billId: bill.id,
        customerId: bill.customerId,
        amount: bill.totalAmount,
        paymentDate: new Date(bill.dueDate.getFullYear(), bill.dueDate.getMonth(), bill.dueDate.getDate() - 5),
        method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        status: 'COMPLETED',
        receiptNo: `RCPT${Date.now()}${Math.floor(Math.random() * 1000)}`
      }
    })
  }
  console.log(`✓ ${paidBills.length} payments created`)

  // ============================================
  // 7. CREATE COMPLAINTS
  // ============================================
  console.log('\n📞 Creating complaints...')

  const complaints = [
    {
      customerId: customer1Profile.id,
      subject: 'High Water Bill',
      description: 'My water bill seems unusually high this month. Could you please review the meter reading?',
      status: 'RESOLVED',
      response: 'We have reviewed your meter reading and it appears correct. The increase is due to higher consumption.',
      createdAt: new Date(2024, 4, 10)
    },
    {
      customerId: customer2Profile.id,
      subject: 'Water Leak',
      description: 'There appears to be a water leak near my property. Please send someone to check.',
      status: 'IN_PROGRESS',
      response: 'We have assigned a technician to investigate the issue.',
      createdAt: new Date(2024, 5, 1)
    },
    {
      customerId: customer3Profile.id,
      subject: 'Meter Not Working',
      description: 'My water meter seems to be stuck. The reading hasn\'t changed in weeks.',
      status: 'PENDING',
      response: null,
      createdAt: new Date(2024, 5, 15)
    },
    {
      customerId: customer4Profile.id,
      subject: 'Late Payment Penalty',
      description: 'I paid my bill on time but still received a penalty. Please check.',
      status: 'RESOLVED',
      response: 'We have verified your payment was received on time. The penalty has been removed.',
      createdAt: new Date(2024, 4, 20)
    },
    {
      customerId: customer1Profile.id,
      subject: 'Billing Question',
      description: 'I would like to understand how the water charges are calculated.',
      status: 'RESOLVED',
      response: 'Water charges are based on your consumption multiplied by the current tariff rate.',
      createdAt: new Date(2024, 3, 5)
    }
  ]

  for (const complaint of complaints) {
    await prisma.complaint.create({
      data: complaint
    })
  }
  console.log(`✓ ${complaints.length} complaints created`)

  // ============================================
  // 8. CREATE NOTIFICATIONS
  // ============================================
  console.log('\n🔔 Creating notifications...')

  const allUsers = await prisma.user.findMany()

  const notifications = [
    {
      title: 'Welcome to WaterBill System',
      message: 'Thank you for registering with WaterBill Management System. You can now view and pay your bills online.',
      type: 'SYSTEM_ANNOUNCEMENT'
    },
    {
      title: 'New Bill Generated',
      message: 'Your water bill for this month has been generated. Please login to view and pay.',
      type: 'BILL_GENERATED'
    },
    {
      title: 'Payment Confirmation',
      message: 'Your recent payment has been received and processed. Thank you for your prompt payment.',
      type: 'PAYMENT_CONFIRMATION'
    },
    {
      title: 'Bill Due Reminder',
      message: 'Your water bill payment is due in 5 days. Please make sure to pay on time to avoid penalties.',
      type: 'DUE_REMINDER'
    },
    {
      title: 'Complaint Updated',
      message: 'Your complaint has been updated. Please login to view the response.',
      type: 'COMPLAINT_UPDATE'
    }
  ]

  for (const user of allUsers) {
    // Create 2-3 notifications per user
    const numNotifications = Math.floor(Math.random() * 3) + 2
    for (let i = 0; i < numNotifications; i++) {
      const notification = notifications[Math.floor(Math.random() * notifications.length)]
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          isRead: i === 0 ? false : true,
          createdAt: new Date(2024, 5, Math.floor(Math.random() * 20) + 1)
        }
      })
    }
  }
  console.log(`✓ Notifications created for ${allUsers.length} users`)

  // ============================================
  // 9. CREATE TARIFFS
  // ============================================
  console.log('\n📈 Creating tariffs...')

  const tariffs = [
    {
      minUnits: 0,
      maxUnits: 50,
      ratePerUnit: 1.50,
      sewerRate: 0.30,
      taxRate: 0.08,
      effectiveFrom: new Date(2024, 0, 1),
      isActive: false
    },
    {
      minUnits: 51,
      maxUnits: 100,
      ratePerUnit: 2.00,
      sewerRate: 0.40,
      taxRate: 0.08,
      effectiveFrom: new Date(2024, 0, 1),
      isActive: false
    },
    {
      minUnits: 101,
      maxUnits: 200,
      ratePerUnit: 2.50,
      sewerRate: 0.50,
      taxRate: 0.10,
      effectiveFrom: new Date(2024, 0, 1),
      isActive: true
    },
    {
      minUnits: 201,
      maxUnits: 999999,
      ratePerUnit: 3.00,
      sewerRate: 0.60,
      taxRate: 0.10,
      effectiveFrom: new Date(2024, 0, 1),
      isActive: true
    }
  ]

  for (const tariff of tariffs) {
    await prisma.tariff.create({
      data: tariff
    })
  }
  console.log(`✓ ${tariffs.length} tariffs created`)

  // ============================================
  // 10. CREATE SYSTEM SETTINGS
  // ============================================
  console.log('\n⚙️ Creating system settings...')

  const settings = [
    {
      key: 'company_name',
      value: 'WaterBill Management System',
      description: 'Company/Organization Name'
    },
    {
      key: 'company_email',
      value: 'support@waterbill.com',
      description: 'Support Email Address'
    },
    {
      key: 'company_phone',
      value: '+1-800-123-4567',
      description: 'Contact Phone Number'
    },
    {
      key: 'bill_due_days',
      value: '15',
      description: 'Number of days until bill is due'
    },
    {
      key: 'late_penalty_rate',
      value: '0.05',
      description: 'Late payment penalty rate (5%)'
    },
    {
      key: 'currency',
      value: 'USD',
      description: 'Currency symbol'
    }
  ]

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: setting,
      create: setting
    })
  }
  console.log(`✓ ${settings.length} system settings created`)

  // ============================================
  // SUMMARY
  // ============================================
  console.log('\n' + '='.repeat(50))
  console.log('✅ SEEDING COMPLETED SUCCESSFULLY!')
  console.log('='.repeat(50))
  console.log('\n📊 Database Summary:')
  console.log(`   👥 Users: ${allUsers.length}`)
  console.log(`   🏠 Customers: 5`)
  console.log(`   👮 Officers: 2`)
  console.log(`   📊 Meter Readings: ${allReadings.length}`)
  console.log(`   💰 Bills: ${bills.length}`)
  console.log(`   💳 Payments: ${paidBills.length}`)
  console.log(`   📞 Complaints: ${complaints.length}`)
  console.log(`   🔔 Notifications: Multiple per user`)
  console.log(`   📈 Tariffs: ${tariffs.length}`)
  console.log(`   ⚙️ Settings: ${settings.length}`)
  
  console.log('\n🔐 Default Login Credentials:')
  console.log('   ⭐ Super Admin:  admin@waterbill.com / admin123')
  console.log('   👮 Water Officer: officer@waterbill.com / officer123')
  console.log('   👮 Water Officer: sarah.officer@waterbill.com / officer123')
  console.log('   🏠 Customer:      customer@example.com / customer123')
  console.log('   🏠 Customer:      jane.smith@example.com / customer123')
  console.log('   🏠 Customer:      robert.brown@example.com / customer123')
  console.log('   🏠 Customer:      emily.davis@example.com / customer123')
}

// Run the seed function
main()
  .catch((e) => {
    console.error('\n❌ Seeding failed!')
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    console.log('\n🔌 Database connection closed')
  })