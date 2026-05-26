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
    const customerId = searchParams.get('customerId')
    
    let where = {}
    
    // Filter by customer if provided
    if (customerId) {
      where.customerId = customerId
    }
    
    let bills = []
    
    if (user.role === 'SUPER_ADMIN') {
      bills = await prisma.bill.findMany({
        where,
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
        where,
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
        where: { 
          ...where,
          customerId: user.customer.id 
        },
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
    const { customerId, month, year, totalAmount, dueDate } = body
    
    const bill = await prisma.bill.create({
      data: {
        customerId,
        month,
        year,
        totalAmount,
        dueDate: new Date(dueDate),
        status: 'UNPAID',
        waterCharges: body.waterCharges || 0,
        sewerCharges: body.sewerCharges || 0,
        taxes: body.taxes || 0,
        penalties: body.penalties || 0,
        meterReadingId: body.meterReadingId
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Bill created successfully',
      data: bill
    })
  } catch (error) {
    console.error('Error creating bill:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}