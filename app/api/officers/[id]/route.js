import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

// GET single officer
export async function GET(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const officer = await prisma.officer.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            createdAt: true
          }
        }
      }
    })
    
    if (!officer) {
      return NextResponse.json(
        { success: false, message: 'Officer not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: officer
    })
  } catch (error) {
    console.error('Error fetching officer:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT update officer
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { name, email, phone, employeeId, department } = await request.json()
    
    const officer = await prisma.officer.findUnique({
      where: { id: params.id },
      include: { user: true }
    })
    
    if (!officer) {
      return NextResponse.json(
        { success: false, message: 'Officer not found' },
        { status: 404 }
      )
    }
    
    // Check if email already exists for another user
    if (email !== officer.user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })
      if (existingUser) {
        return NextResponse.json(
          { success: false, message: 'Email already exists' },
          { status: 400 }
        )
      }
    }
    
    // Check if employee ID already exists for another officer
    if (employeeId !== officer.employeeId) {
      const existingOfficer = await prisma.officer.findUnique({
        where: { employeeId }
      })
      if (existingOfficer) {
        return NextResponse.json(
          { success: false, message: 'Employee ID already exists' },
          { status: 400 }
        )
      }
    }
    
    // Update user
    await prisma.user.update({
      where: { id: officer.userId },
      data: {
        name,
        email,
        phone: phone || null
      }
    })
    
    // Update officer
    const updatedOfficer = await prisma.officer.update({
      where: { id: params.id },
      data: {
        employeeId,
        department
      },
      include: {
        user: true
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Officer updated successfully',
      data: updatedOfficer
    })
  } catch (error) {
    console.error('Error updating officer:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE officer
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const officer = await prisma.officer.findUnique({
      where: { id: params.id },
      include: {
        user: true,
        meterReadings: true
      }
    })
    
    if (!officer) {
      return NextResponse.json(
        { success: false, message: 'Officer not found' },
        { status: 404 }
      )
    }
    
    // Use transaction to handle all deletions properly
    await prisma.$transaction(async (prisma) => {
      // First, update any meter readings that reference this officer
      if (officer.meterReadings && officer.meterReadings.length > 0) {
        await prisma.meterReading.updateMany({
          where: { officerId: officer.id },
          data: { officerId: null }
        })
      }
      
      // Delete notifications for this user
      await prisma.notification.deleteMany({
        where: { userId: officer.userId }
      })
      
      // Update complaints resolved by this user
      await prisma.complaint.updateMany({
        where: { resolvedBy: officer.userId },
        data: { resolvedBy: null }
      })
      
      // Delete the officer record
      await prisma.officer.delete({
        where: { id: params.id }
      })
      
      // Finally delete the user
      await prisma.user.delete({
        where: { id: officer.userId }
      })
    })
    
    return NextResponse.json({
      success: true,
      message: 'Officer deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting officer:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}