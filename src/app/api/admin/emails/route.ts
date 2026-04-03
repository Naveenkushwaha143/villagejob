import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com'

// GET /api/admin/emails — Fetch all allowed admin emails
export async function GET(request: NextRequest) {
  try {
    // Get requester email from header
    const requesterEmail = request.headers.get('x-admin-email')
    if (!requesterEmail) {
      return NextResponse.json(
        { success: false, message: 'अनधिकृत — एडमिन ईमेल हेडर आवश्यक है' },
        { status: 401 }
      )
    }

    // Only super admin can manage admin emails
    if (requesterEmail.toLowerCase().trim() !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { success: false, message: 'अनधिकृत — केवल मुख्य एडमिन ही एडमिन ईमेल प्रबंधित कर सकते हैं' },
        { status: 403 }
      )
    }

    const emails = await db.$queryRawUnsafe<
      {
        id: string
        email: string
        addedBy: string
        isActive: number
        createdAt: string
      }[]
    >('SELECT id, email, addedBy, isActive, createdAt FROM AdminEmail ORDER BY createdAt DESC')

    return NextResponse.json({
      success: true,
      data: emails.map((e) => ({
        ...e,
        isActive: Boolean(e.isActive),
        isSuperAdmin: e.email === SUPER_ADMIN_EMAIL,
      })),
    })
  } catch (error: unknown) {
    console.error('Fetch admin emails error:', error)
    return NextResponse.json(
      { success: false, message: 'एडमिन ईमेल लोड करने में विफल' },
      { status: 500 }
    )
  }
}

// POST /api/admin/emails — Add a new admin email
export async function POST(request: NextRequest) {
  try {
    const requesterEmail = request.headers.get('x-admin-email')
    if (!requesterEmail) {
      return NextResponse.json(
        { success: false, message: 'अनधिकृत — एडमिन ईमेल हेडर आवश्यक है' },
        { status: 401 }
      )
    }

    if (requesterEmail.toLowerCase().trim() !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { success: false, message: 'अनधिकृत — केवल मुख्य एडमिन ही नई एडमिन ईमेल जोड़ सकते हैं' },
        { status: 403 }
      )
    }

    const { email } = await request.json()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'कृपया एक मान्य ईमेल दर्ज करें' },
        { status: 400 }
      )
    }

    const lowerEmail = email.toLowerCase().trim()

    // Check if already exists
    const existing = await db.$queryRawUnsafe<{ id: string }[]>(
      'SELECT id FROM AdminEmail WHERE email = ?',
      lowerEmail
    )
    if (existing && existing.length > 0) {
      // Reactivate if inactive
      await db.$executeRawUnsafe(
        'UPDATE AdminEmail SET isActive = 1, addedBy = ? WHERE email = ?',
        requesterEmail,
        lowerEmail
      )
      return NextResponse.json({
        success: true,
        message: `✅ ईमेल ${lowerEmail} पहले से मौजूद था, फिर से सक्रिय कर दिया गया`,
      })
    }

    // Insert new admin email
    await db.$executeRawUnsafe(
      'INSERT INTO AdminEmail (id, email, addedBy, isActive) VALUES (?, ?, ?, 1)',
      `admin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      lowerEmail,
      requesterEmail
    )

    return NextResponse.json(
      {
        success: true,
        message: `✅ ${lowerEmail} को एडमिन एक्सेस दे दिया गया। अब यह ईमेल एडमिन के रूप में रजिस्टर कर सकता है।`,
      },
      { status: 201 }
    )
  } catch (error: unknown) {
    console.error('Add admin email error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { success: false, message: `एडमिन ईमेल जोड़ने में विफल: ${message}` },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/emails — Remove (deactivate) an admin email
export async function DELETE(request: NextRequest) {
  try {
    const requesterEmail = request.headers.get('x-admin-email')
    if (!requesterEmail) {
      return NextResponse.json(
        { success: false, message: 'अनधिकृत — एडमिन ईमेल हेडर आवश्यक है' },
        { status: 401 }
      )
    }

    if (requesterEmail.toLowerCase().trim() !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { success: false, message: 'अनधिकृत — केवल मुख्य एडमिन ही एडमिन ईमेल हटा सकते हैं' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const emailToRemove = searchParams.get('email')

    if (!emailToRemove) {
      return NextResponse.json(
        { success: false, message: 'ईमेल पैरामीटर आवश्यक है' },
        { status: 400 }
      )
    }

    // Cannot remove super admin
    if (emailToRemove.toLowerCase().trim() === SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { success: false, message: '⚠️ मुख्य एडमिन को हटाया नहीं जा सकता' },
        { status: 403 }
      )
    }

    await db.$executeRawUnsafe(
      'DELETE FROM AdminEmail WHERE email = ?',
      emailToRemove.toLowerCase().trim()
    )

    return NextResponse.json({
      success: true,
      message: `✅ ${emailToRemove} को एडमिन एक्सेस से हटा दिया गया`,
    })
  } catch (error: unknown) {
    console.error('Remove admin email error:', error)
    return NextResponse.json(
      { success: false, message: 'एडमिन ईमेल हटाने में विफल' },
      { status: 500 }
    )
  }
}
