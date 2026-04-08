import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Decode Google JWT credential (base64url payload) without external library
function decodeJwtPayload(credential: string): Record<string, unknown> | null {
  try {
    const parts = credential.split('.')
    if (parts.length !== 3) return null
    // base64url decode the payload (middle part)
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const decoded = atob(payload)
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { credential, role } = body

    // Validate inputs
    if (!credential) {
      return NextResponse.json(
        { success: false, message: 'Google credential is required' },
        { status: 400 }
      )
    }

    if (!role || !['worker', 'farmer', 'admin'].includes(role)) {
      return NextResponse.json(
        { success: false, message: 'Valid role is required' },
        { status: 400 }
      )
    }

    // Decode the Google JWT token
    const payload = decodeJwtPayload(credential)
    if (!payload) {
      return NextResponse.json(
        { success: false, message: 'Google token अमान्य है। कृपया पुनः प्रयास करें।' },
        { status: 401 }
      )
    }

    const googleEmail = payload.email as string
    const googleName = (payload.name as string) || ''
    const googlePicture = (payload.picture as string) || ''
    const googleSub = (payload.sub as string) || ''

    if (!googleEmail) {
      return NextResponse.json(
        { success: false, message: 'Google account से email नहीं मिला।' },
        { status: 400 }
      )
    }

    // ─── Check if user already exists ─────────────────────────────
    const existingUser = await db.user.findUnique({
      where: { email: googleEmail.toLowerCase().trim() },
    })

    if (existingUser) {
      // Role mismatch check
      if (existingUser.role !== role) {
        const roleMap: Record<string, string> = {
          worker: 'मजदूर',
          farmer: 'किसान',
          admin: 'एडमिन',
        }
        return NextResponse.json({
          success: false,
          message: `यह खाता ${roleMap[existingUser.role] || existingUser.role} का है। कृपया ${roleMap[existingUser.role] || existingUser.role} लॉगिन से लॉगिन करें।`,
          userRole: existingUser.role,
        })
      }

      if (!existingUser.isActive) {
        return NextResponse.json(
          { success: false, message: 'Account deactivated. कृपया support से संपर्क करें।' },
          { status: 403 }
        )
      }

      // Build profile data
      let profileData: Record<string, unknown> | null = null
      if (existingUser.role === 'worker') {
        profileData = await db.worker.findUnique({
          where: { userId: existingUser.id },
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
      } else if (existingUser.role === 'farmer') {
        profileData = await db.farmer.findUnique({
          where: { userId: existingUser.id },
        })
      }

      // Update profile photo from Google if not set
      if (!existingUser.profilePhoto && googlePicture) {
        await db.user.update({
          where: { id: existingUser.id },
          data: { profilePhoto: googlePicture },
        })
        existingUser.profilePhoto = googlePicture
      }

      const { password: _pwd, ...userWithoutPassword } = existingUser

      return NextResponse.json({
        success: true,
        message: 'Google लॉगिन सफल! 🎉',
        data: {
          user: { ...userWithoutPassword, profilePhoto: existingUser.profilePhoto || googlePicture },
          profile: profileData,
        },
        isNewUser: false,
      })
    }

    // ─── New User Registration via Google ─────────────────────────

    // Admin role check
    if (role === 'admin') {
      const lowerEmail = googleEmail.toLowerCase().trim()
      if (lowerEmail !== SUPER_ADMIN_EMAIL) {
        const allowedAdmin = await db.$queryRawUnsafe<
          { id: string; email: string; isActive: number }[]
        >(
          'SELECT id, email, isActive FROM AdminEmail WHERE email = ? AND isActive = 1',
          lowerEmail
        )
        if (!allowedAdmin || allowedAdmin.length === 0) {
          return NextResponse.json({
            success: false,
            message: '⚠️ एडमिन रजिस्ट्रेशन अनुमत नहीं। केवल अधिकृत ईमेल ही एडमिन के रूप में रजिस्टर कर सकते हैं।',
          }, { status: 403 })
        }
      } else {
        // Auto-ensure super admin exists
        const existing = await db.$queryRawUnsafe<{ id: string }[]>(
          'SELECT id FROM AdminEmail WHERE email = ?',
          SUPER_ADMIN_EMAIL
        )
        if (!existing || existing.length === 0) {
          await db.$executeRawUnsafe(
            'INSERT INTO AdminEmail (id, email, addedBy, isActive) VALUES (?, ?, ?, 1)',
            `super-${Date.now()}`,
            SUPER_ADMIN_EMAIL,
            'SYSTEM'
          )
        }
      }
    }

    // Split name into firstName/lastName
    const nameParts = googleName.trim().split(/\s+/)
    const firstName = nameParts[0] || 'Google'
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User'

    // Generate unique phone placeholder for Google users
    const uniquePhone = `g_${Date.now()}_${googleSub.slice(0, 6)}`

    // Create user
    const newUser = await db.user.create({
      data: {
        email: googleEmail.toLowerCase().trim(),
        password: null, // No password for Google auth users
        firstName,
        lastName,
        gender: 'male',
        phone: uniquePhone,
        role,
        profilePhoto: googlePicture || null,
        isActive: true,
      },
    })

    // Create role-specific profile for worker/farmer
    let profileData: Record<string, unknown> | null = null

    if (role === 'worker') {
      const worker = await db.worker.create({
        data: {
          userId: newUser.id,
          hourlyRate: 0,
          dailyRate: 0,
          bio: null,
          experience: null,
          state: '',
          district: '',
          block: null,
          village: null,
          wardNo: null,
          pincode: null,
          isAvailable: true,
        },
      })
      profileData = await db.worker.findUnique({
        where: { id: worker.id },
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
    } else if (role === 'farmer') {
      const farmer = await db.farmer.create({
        data: {
          userId: newUser.id,
          farmName: null,
          farmType: null,
          state: '',
          district: '',
          block: null,
          village: null,
          wardNo: null,
          pincode: null,
        },
      })
      profileData = await db.farmer.findUnique({
        where: { id: farmer.id },
      })
    }

    const { password: _pwd2, ...userWithoutPassword } = newUser

    return NextResponse.json({
      success: true,
      message: 'Google से रजिस्ट्रेशन सफल! 🎉',
      data: {
        user: userWithoutPassword,
        profile: profileData,
      },
      isNewUser: true,
    }, { status: 201 })
  } catch (error: unknown) {
    console.error('Google auth error:', error)
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json(
      { success: false, message: `Google लॉगिन विफल: ${message}` },
      { status: 500 }
    )
  }
}
