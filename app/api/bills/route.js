import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    
    let bills = []
    
    if (user.role === 'SUPER_ADMIN') {
      bills = await prisma.bill.findMany({
        take: limit,
        orderBy: { generatedAt: 'desc' },
        include: {
          customer: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true
                }
              }
            }
          },
          payments: true
        }
      })
    } else if (user.role === 'OFFICER') {
      bills = await prisma.bill.findMany({
        take: limit,
        orderBy: { generatedAt: 'desc' },
        include: {
          customer: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true
                }
              }
            }
          }
        }
      })
    } else if (user.role === 'CUSTOMER' && user.customer) {
      bills = await prisma.bill.findMany({
        where: { customerId: user.customer.id },
        orderBy: { generatedAt: 'desc' },
        include: {
          payments: true
        }
      })
    }
    
    // Format bills for response
    const formattedBills = bills.map(bill => ({
      id: bill.id,
      customer: bill.customer?.user?.name || 'Unknown',
      customerName: bill.customer?.user?.name,
      amount: bill.totalAmount,
      totalAmount: bill.totalAmount,
      status: bill.status,
      dueDate: bill.dueDate,
      generatedAt: bill.generatedAt,
      month: bill.month,
      year: bill.year,
      waterCharges: bill.waterCharges,
      sewerCharges: bill.sewerCharges,
      taxes: bill.taxes,
      penalties: bill.penalties
    }))
    
    return NextResponse.json({
      success: true,
      data: formattedBills
    })
  } catch (error) {
    console.error('Error fetching bills:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}