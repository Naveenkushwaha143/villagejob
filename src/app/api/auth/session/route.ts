import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'User ID is required' },
        { status: 400 }
      )
    }

    // Find user by ID
    const user = await db.user.findUnique({
      where: { id: userId },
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

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      )
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account has been deactivated' },
        { status: 403 }
      )
    }

    // Fetch role-specific profile
    let profile: Record<string, unknown> | null = null

    if (user.role === 'worker') {
      profile = await db.worker.findUnique({
        where: { userId: user.id },
        include: {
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
    } else if (user.role === 'farmer') {
      profile = await db.farmer.findUnique({
        where: { userId: user.id },
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        user,
        profile,
      },
    })
  } catch (error: unknown) {
    console.error('Session check error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Session check failed: ${message}` },
      { status: 500 }
    )
  }
}
