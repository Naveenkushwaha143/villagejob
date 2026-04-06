import { NextRequest, NextResponse } from 'next/server'

// In-memory session store (shared with callback route via globalThis)
function getSessions() {
  if (!(globalThis as Record<string, unknown>).__googleSessions) {
    (globalThis as Record<string, unknown>).__googleSessions = new Map()
  }
  return (globalThis as Record<string, unknown>).__googleSessions as Map<string, {
    user: Record<string, unknown>
    profile: Record<string, unknown> | null
    isNewUser: boolean
    expires: number
  }>
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json({ success: false, message: 'Session token required' }, { status: 400 })
    }

    const sessions = getSessions()
    const session = sessions.get(token)

    if (!session) {
      return NextResponse.json({ success: false, message: 'Session expired. कृपया फिर से लॉगिन करें।' }, { status: 401 })
    }

    if (session.expires < Date.now()) {
      sessions.delete(token)
      return NextResponse.json({ success: false, message: 'Session expired. कृपया फिर से लॉगिन करें।' }, { status: 401 })
    }

    // One-time use
    sessions.delete(token)

    return NextResponse.json({
      success: true,
      data: { user: session.user, profile: session.profile, isNewUser: session.isNewUser },
    })
  } catch (error: unknown) {
    console.error('Google session error:', error)
    return NextResponse.json({ success: false, message: 'Session error' }, { status: 500 })
  }
}
