import { NextRequest, NextResponse } from 'next/server'

interface GoogleSession {
  user: Record<string, unknown>
  profile: Record<string, unknown> | null
  isNewUser: boolean
  expires: number
}

function getGoogleSessions(): Map<string, GoogleSession> {
  if (!(globalThis as Record<string, unknown>).__googleSessions) {
    (globalThis as Record<string, unknown>).__googleSessions = new Map<string, GoogleSession>()
  }
  return (globalThis as Record<string, unknown>).__googleSessions as Map<string, GoogleSession>
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { token, user, profile, isNewUser } = body

    if (!token || !user) {
      return NextResponse.json(
        { success: false, message: 'Token and user required' },
        { status: 400 }
      )
    }

    const sessions = getGoogleSessions()
    sessions.set(token, {
      user,
      profile: profile || null,
      isNewUser: isNewUser || false,
      expires: Date.now() + 120 * 1000, // 2 minutes
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to store session' },
      { status: 500 }
    )
  }
}
