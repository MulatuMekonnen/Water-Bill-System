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
    
    // Get recent activities from various sources
    const recentCustomers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        name: true,
        createdAt: true
      }
    })
    
    const recentPayments = await prisma.payment.findMany({
      orderBy: { paymentDate: 'desc' },
      take: 3,
      include: {
        customer: {
          include: {
            user: {
              select: { name: true }
            }
          }
        }
      }
    })
    
    const recentComplaints = await prisma.complaint.findMany({
      orderBy: { createdAt: 'desc' },
      take: 2,
      include: {
        customer: {
          include: {
            user: {
              select: { name: true }
            }
          }
        }
      }
    })
    
    const activities = []
    let uniqueId = 0
    
    recentCustomers.forEach(customer => {
      activities.push({
        id: `customer-${customer.id}-${Date.now()}-${uniqueId++}`,
        message: `New customer registered: ${customer.name}`,
        time: getTimeAgo(customer.createdAt),
        type: 'success',
        user: customer.name
      })
    })
    
    recentPayments.forEach(payment => {
      activities.push({
        id: `payment-${payment.id}-${Date.now()}-${uniqueId++}`,
        message: `Payment received of $${payment.amount}`,
        time: getTimeAgo(payment.paymentDate),
        type: 'success',
        user: payment.customer?.user?.name,
        amount: payment.amount
      })
    })
    
    recentComplaints.forEach(complaint => {
      activities.push({
        id: `complaint-${complaint.id}-${Date.now()}-${uniqueId++}`,
        message: `New complaint filed: ${complaint.subject}`,
        time: getTimeAgo(complaint.createdAt),
        type: 'warning',
        user: complaint.customer?.user?.name
      })
    })
    
    // Sort by time (most recent first)
    activities.sort((a, b) => {
      const timeA = parseTimeAgo(a.time)
      const timeB = parseTimeAgo(b.time)
      return timeB - timeA
    })
    
    return NextResponse.json(activities.slice(0, 10))
  } catch (error) {
    console.error('Error fetching activities:', error)
    return NextResponse.json([])
  }
}

function getTimeAgo(date) {
  const now = new Date()
  const diffMs = now - new Date(date)
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
}

function parseTimeAgo(timeStr) {
  const now = Date.now()
  const value = parseInt(timeStr)
  
  if (timeStr.includes('minute')) return now - (value * 60000)
  if (timeStr.includes('hour')) return now - (value * 3600000)
  if (timeStr.includes('day')) return now - (value * 86400000)
  return now
}