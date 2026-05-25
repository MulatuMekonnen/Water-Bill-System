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
    
    const complaints = await prisma.complaint.findMany({
      include: {
        customer: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                phone: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json({
      success: true,
      data: complaints
    })
  } catch (error) {
    console.error('Error fetching complaints:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { complaintId, response, status } = await request.json()
    
    const complaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        response,
        status,
        resolvedBy: user.id,
        updatedAt: new Date()
      }
    })
    
    // Create notification for customer
    await prisma.notification.create({
      data: {
        userId: complaint.customerId,
        title: 'Complaint Updated',
        message: `Your complaint has been ${status.toLowerCase()}. ${response ? 'Please check the response.' : ''}`,
        type: 'COMPLAINT_UPDATE',
        isRead: false
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Complaint updated successfully',
      data: complaint
    })
  } catch (error) {
    console.error('Error updating complaint:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}