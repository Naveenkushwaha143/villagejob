import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PUT: Update user profile
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const { firstName, lastName, phone, gender, age, profilePhoto } = body

    // Check if user exists
    const existingUser = await db.user.findUnique({ where: { id } })
    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      )
    }

    // Check for duplicate phone if phone is being updated
    if (phone && phone !== existingUser.phone) {
      if (!/^\d{10}$/.test(phone)) {
        return NextResponse.json(
          { success: false, message: 'Phone must be exactly 10 digits', errors: { phone: 'Phone must be exactly 10 digits' } },
          { status: 400 }
        )
      }
      const duplicatePhone = await db.user.findUnique({ where: { phone } })
      if (duplicatePhone) {
        return NextResponse.json(
          { success: false, message: 'Phone number already in use', errors: { phone: 'Phone number already in use' } },
          { status: 409 }
        )
      }
    }

    // Update user
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        ...(firstName !== undefined && { firstName: firstName.trim() }),
        ...(lastName !== undefined && { lastName: lastName.trim() }),
        ...(phone !== undefined && { phone }),
        ...(gender !== undefined && { gender }),
        ...(age !== undefined && { age: age ? parseInt(age, 10) : null }),
        ...(profilePhoto !== undefined && { profilePhoto }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        gender: true,
        age: true,
        phone: true,
        role: true,
        profilePhoto: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    })
  } catch (error: unknown) {
    console.error('User update error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Update failed: ${message}` },
      { status: 500 }
    )
  }
}

// DELETE: Soft delete (set isActive = false)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if user exists
    const existingUser = await db.user.findUnique({ where: { id } })
    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      )
    }

    // Soft delete
    const deactivatedUser = await db.user.update({
      where: { id },
      data: { isActive: false },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Account deactivated successfully',
      data: deactivatedUser,
    })
  } catch (error: unknown) {
    console.error('User delete error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Deactivation failed: ${message}` },
      { status: 500 }
    )
  }
}
