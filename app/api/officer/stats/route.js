import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Get statistics for officer dashboard
    const totalCustomers = await prisma.customer.count()
    const pendingReadings = await prisma.meterReading.count({
      where: { status: 'PENDING' }
    })
    const pendingBills = await prisma.bill.count({
      where: { status: 'UNPAID' }
    })
    const pendingComplaints = await prisma.complaint.count({
      where: { status: { in: ['PENDING', 'IN_PROGRESS'] } }
    })
    
    const completedReadings = await prisma.meterReading.count({
      where: { status: 'APPROVED' }
    })
    
    const paidBills = await prisma.bill.findMany({
      where: { status: 'PAID' },
      select: { totalAmount: true }
    })
    
    const totalRevenue = paidBills.reduce((sum, bill) => sum + bill.totalAmount, 0)
    
    return NextResponse.json({
      totalCustomers,
      pendingReadings,
      pendingBills,
      pendingComplaints,
      completedReadings,
      totalRevenue
    })
  } catch (error) {
    console.error('Error fetching officer stats:', error)
    return NextResponse.json({}, { status: 500 })
  }
}