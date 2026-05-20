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
    
    let bills
    
    if (user.role === 'CUSTOMER' && user.customer) {
      bills = await prisma.bill.findMany({
        where: { customerId: user.customer.id },
        orderBy: { year: 'desc', month: 'desc' }
      })
    } else {
      bills = await prisma.bill.findMany({
        include: { customer: { include: { user: true } } },
        orderBy: { year: 'desc', month: 'desc' }
      })
    }
    
    return NextResponse.json({ success: true, data: bills })
  } catch (error) {
    console.error('Error fetching bills:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}