import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get farmer details with user info
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const farmer = await db.farmer.findUnique({
      where: { id },
      include: {
        user: {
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
          },
        },
      },
    })

    if (!farmer) {
      return NextResponse.json(
        { success: false, message: 'Farmer not found' },
        { status: 404 }
      )
    }

    if (!farmer.user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Farmer profile is no longer available' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: farmer,
    })
  } catch (error: unknown) {
    console.error('Farmer detail error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to fetch farmer: ${message}` },
      { status: 500 }
    )
  }
}

// PUT: Update farmer profile
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const {
      farmName,
      farmType,
      state,
      district,
      block,
      village,
      wardNo,
      pincode,
    } = body

    // Check if farmer exists
    const existingFarmer = await db.farmer.findUnique({
      where: { id },
      include: { user: true },
    })

    if (!existingFarmer) {
      return NextResponse.json(
        { success: false, message: 'Farmer not found' },
        { status: 404 }
      )
    }

    if (!existingFarmer.user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Farmer account is deactivated' },
        { status: 403 }
      )
    }

    // Validate pincode if provided
    if (pincode && !/^\d{6}$/.test(pincode)) {
      return NextResponse.json(
        { success: false, message: 'Pincode must be exactly 6 digits', errors: { pincode: 'Pincode must be exactly 6 digits' } },
        { status: 400 }
      )
    }

    // Update farmer profile
    const updatedFarmer = await db.farmer.update({
      where: { id },
      data: {
        ...(farmName !== undefined && { farmName: farmName.trim() || null }),
        ...(farmType !== undefined && { farmType: farmType || null }),
        ...(state !== undefined && { state: state.trim() }),
        ...(district !== undefined && { district: district.trim() }),
        ...(block !== undefined && { block: block ? block.trim() : null }),
        ...(village !== undefined && { village: village ? village.trim() : null }),
        ...(wardNo !== undefined && { wardNo: wardNo ? String(wardNo) : null }),
        ...(pincode !== undefined && { pincode: pincode || null }),
      },
    })

    // Fetch the updated farmer with user
    const completeFarmer = await db.farmer.findUnique({
      where: { id },
      include: {
        user: {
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
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Farmer profile updated successfully',
      data: completeFarmer,
    })
  } catch (error: unknown) {
    console.error('Farmer update error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Update failed: ${message}` },
      { status: 500 }
    )
  }
}
