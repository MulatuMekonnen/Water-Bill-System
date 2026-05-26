import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function PUT(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { name, phone, address, houseNumber, department } = await request.json()
    
    // Update user basic info
    await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        phone: phone || null
      }
    })
    
    // Update role-specific information
    if (user.role === 'CUSTOMER' && user.customer) {
      await prisma.customer.update({
        where: { userId: user.id },
        data: {
          address: address || '',
          houseNumber: houseNumber || ''
        }
      })
    } else if (user.role === 'OFFICER' && user.officer) {
      await prisma.officer.update({
        where: { userId: user.id },
        data: {
          department: department || ''
        }
      })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully'
    })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}