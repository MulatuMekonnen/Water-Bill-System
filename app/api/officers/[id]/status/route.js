import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { isActive } = await request.json()
    
    const officer = await prisma.officer.findUnique({
      where: { id: params.id }
    })
    
    if (!officer) {
      return NextResponse.json(
        { success: false, message: 'Officer not found' },
        { status: 404 }
      )
    }
    
    const updatedUser = await prisma.user.update({
      where: { id: officer.userId },
      data: { isActive }
    })
    
    return NextResponse.json({
      success: true,
      message: `Officer ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedUser
    })
  } catch (error) {
    console.error('Error updating officer status:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}