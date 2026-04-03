import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Get worker details with user info, skills, and profile
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const showContact = searchParams.get('showContact') === 'true'

    const worker = await db.worker.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: showContact,
            firstName: true,
            lastName: true,
            gender: true,
            age: true,
            phone: showContact,
            role: true,
            profilePhoto: true,
            isActive: true,
            createdAt: true,
          },
        },
        skills: {
          include: {
            skill: {
              select: {
                id: true,
                nameHindi: true,
                nameEnglish: true,
                category: true,
              },
            },
          },
        },
      },
    })

    if (!worker) {
      return NextResponse.json(
        { success: false, message: 'Worker not found' },
        { status: 404 }
      )
    }

    if (!worker.user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Worker profile is no longer available' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: worker,
    })
  } catch (error: unknown) {
    console.error('Worker detail error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Failed to fetch worker: ${message}` },
      { status: 500 }
    )
  }
}

// PUT: Update worker profile
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const {
      hourlyRate,
      dailyRate,
      bio,
      experience,
      state,
      district,
      block,
      village,
      wardNo,
      pincode,
      isAvailable,
      skills,
    } = body

    // Check if worker exists
    const existingWorker = await db.worker.findUnique({
      where: { id },
      include: { user: true },
    })

    if (!existingWorker) {
      return NextResponse.json(
        { success: false, message: 'Worker not found' },
        { status: 404 }
      )
    }

    if (!existingWorker.user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Worker account is deactivated' },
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

    // Update worker profile
    const updatedWorker = await db.worker.update({
      where: { id },
      data: {
        ...(hourlyRate !== undefined && { hourlyRate: parseInt(hourlyRate, 10) || 0 }),
        ...(dailyRate !== undefined && { dailyRate: parseInt(dailyRate, 10) || 0 }),
        ...(bio !== undefined && { bio }),
        ...(experience !== undefined && { experience }),
        ...(state !== undefined && { state: state.trim() }),
        ...(district !== undefined && { district: district.trim() }),
        ...(block !== undefined && { block: block ? block.trim() : null }),
        ...(village !== undefined && { village: village ? village.trim() : null }),
        ...(wardNo !== undefined && { wardNo: wardNo ? String(wardNo) : null }),
        ...(pincode !== undefined && { pincode: pincode || null }),
        ...(isAvailable !== undefined && { isAvailable: Boolean(isAvailable) }),
      },
    })

    // Update skills if provided
    if (skills && Array.isArray(skills)) {
      // Delete existing worker skills
      await db.workerSkill.deleteMany({
        where: { workerId: id },
      })

      // Create new skill associations
      for (const skillData of skills) {
        // Find or create skill
        const skill = await db.skill.upsert({
          where: {
            nameEnglish_nameHindi: {
              nameEnglish: skillData.nameEnglish,
              nameHindi: skillData.nameHindi || skillData.nameEnglish,
            },
          },
          create: {
            nameHindi: skillData.nameHindi || skillData.nameEnglish,
            nameEnglish: skillData.nameEnglish,
            category: skillData.category || 'general',
          },
          update: {},
        })

        await db.workerSkill.create({
          data: {
            workerId: id,
            skillId: skill.id,
          },
        })
      }
    }

    // Fetch the updated worker with all relations
    const completeWorker = await db.worker.findUnique({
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
        skills: {
          include: {
            skill: {
              select: {
                id: true,
                nameHindi: true,
                nameEnglish: true,
                category: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Worker profile updated successfully',
      data: completeWorker,
    })
  } catch (error: unknown) {
    console.error('Worker update error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Update failed: ${message}` },
      { status: 500 }
    )
  }
}
