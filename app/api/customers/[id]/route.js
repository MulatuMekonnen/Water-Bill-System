import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser, hashPassword } from '@/lib/auth'

// GET single customer by ID
export async function GET(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const customer = await prisma.customer.findUnique({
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
        },
        bills: {
          orderBy: { generatedAt: 'desc' },
          take: 10
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
          take: 10
        },
        meterReadings: {
          orderBy: { readingDate: 'desc' },
          take: 12
        },
        complaints: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    })
    
    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Customer not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: customer
    })
  } catch (error) {
    console.error('Error fetching customer:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT update customer
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { name, email, phone, address, houseNumber, isActive, meterNumber } = await request.json()
    
    const customer = await prisma.customer.findUnique({
      where: { id: params.id },
      include: { user: true }
    })
    
    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Customer not found' },
        { status: 404 }
      )
    }
    
    // Check if email already exists for another user
    if (email !== customer.user.email) {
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
    
    // Update user
    await prisma.user.update({
      where: { id: customer.userId },
      data: {
        name,
        email,
        phone: phone || null,
        isActive: isActive !== undefined ? isActive : customer.user.isActive
      }
    })
    
    // Update customer
    const updatedCustomer = await prisma.customer.update({
      where: { id: params.id },
      data: {
        houseNumber,
        address,
        meterNumber: meterNumber || customer.meterNumber
      },
      include: {
        user: true
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Customer updated successfully',
      data: updatedCustomer
    })
  } catch (error) {
    console.error('Error updating customer:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE customer
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const customer = await prisma.customer.findUnique({
      where: { id: params.id },
      include: {
        user: true,
        bills: true,
        payments: true,
        meterReadings: true,
        complaints: true
      }
    })
    
    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Customer not found' },
        { status: 404 }
      )
    }
    
    // Use transaction to handle all deletions properly
    await prisma.$transaction(async (prisma) => {
      // Delete all bills for this customer
      if (customer.bills && customer.bills.length > 0) {
        await prisma.bill.deleteMany({
          where: { customerId: customer.id }
        })
      }
      
      // Delete all payments for this customer
      if (customer.payments && customer.payments.length > 0) {
        await prisma.payment.deleteMany({
          where: { customerId: customer.id }
        })
      }
      
      // Delete all meter readings for this customer
      if (customer.meterReadings && customer.meterReadings.length > 0) {
        await prisma.meterReading.deleteMany({
          where: { customerId: customer.id }
        })
      }
      
      // Delete all complaints for this customer
      if (customer.complaints && customer.complaints.length > 0) {
        await prisma.complaint.deleteMany({
          where: { customerId: customer.id }
        })
      }
      
      // Delete notifications for this user
      await prisma.notification.deleteMany({
        where: { userId: customer.userId }
      })
      
      // Delete the customer record
      await prisma.customer.delete({
        where: { id: params.id }
      })
      
      // Finally delete the user
      await prisma.user.delete({
        where: { id: customer.userId }
      })
    })
    
    return NextResponse.json({
      success: true,
      message: 'Customer deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting customer:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}