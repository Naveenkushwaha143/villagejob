import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Find user by email
    const user = await db.user.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account has been deactivated. Please contact support.' },
        { status: 403 }
      )
    }

    // Compare password
    const isValid = await bcrypt.compare(password, user.password || '')
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Build response based on role
    let profileData: Record<string, unknown> | null = null

    if (user.role === 'worker') {
      profileData = await db.worker.findUnique({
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
      profileData = await db.farmer.findUnique({
        where: { userId: user.id },
      })
    }

    // Return user data without password
    const { password: _pwd, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        profile: profileData,
      },
    })
  } catch (error: unknown) {
    console.error('Login error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Login failed: ${message}` },
      { status: 500 }
    )
  }
}
