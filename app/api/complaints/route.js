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
    
    let complaints
    
    if (user.role === 'CUSTOMER' && user.customer) {
      complaints = await prisma.complaint.findMany({
        where: { customerId: user.customer.id },
        orderBy: { createdAt: 'desc' }
      })
    } else {
      complaints = await prisma.complaint.findMany({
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
        },
        orderBy: { createdAt: 'desc' }
      })
    }
    
    return NextResponse.json({ success: true, data: complaints })
  } catch (error) {
    console.error('Error fetching complaints:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || !user.customer) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { subject, description } = await request.json()
    
    if (!subject || !description) {
      return NextResponse.json(
        { success: false, message: 'Subject and description are required' },
        { status: 400 }
      )
    }
    
    const complaint = await prisma.complaint.create({
      data: {
        customerId: user.customer.id,
        subject,
        description,
        status: 'PENDING'
      }
    })
    
    // Create notification for admin/officers
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'New Complaint Submitted',
        message: `New complaint from ${user.name}: ${subject}`,
        type: 'COMPLAINT_UPDATE'
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint
    })
  } catch (error) {
    console.error('Error creating complaint:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}