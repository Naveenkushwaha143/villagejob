import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com'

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

if (typeof globalThis !== 'undefined' && !(globalThis as Record<string, unknown>).__googleSessionCleanup) {
  (globalThis as Record<string, unknown>).__googleSessionCleanup = true
  setInterval(() => {
    const sessions = getGoogleSessions()
    const now = Date.now()
    for (const [key, val] of sessions) { if (val.expires < now) sessions.delete(key) }
  }, 5 * 60 * 1000)
}

async function exchangeCodeForTokens(code: string, redirectUri: string, codeVerifier?: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId) throw new Error('Google Client ID not configured')
  if (!clientSecret) {
    throw new Error('GOOGLE_CLIENT_SECRET missing. Google Cloud Console se OAuth Client Secret lekar .env.local me set karein.')
  }

  for (let attempt = 0; attempt <= 3; attempt++) {
    try {
      const body = new URLSearchParams({
        code,
        client_id: clientId,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      })
      body.set('client_secret', clientSecret)
      if (codeVerifier) body.set('code_verifier', codeVerifier)

      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      })
      if (!response.ok && response.status >= 500 && attempt < 3) { await new Promise(r => setTimeout(r, 2000 * (attempt + 1))); continue }
      if (!response.ok) {
        const errorText = await response.text()
        if (errorText.includes('client_secret is missing')) {
          throw new Error('Google OAuth client_secret missing. GOOGLE_CLIENT_SECRET env set karein ya PKCE-enabled OAuth client use karein.')
        }
        throw new Error(`Token exchange failed: ${errorText}`)
      }
      return await response.json()
    } catch (err) {
      if (attempt < 3) { await new Promise(r => setTimeout(r, 2000 * (attempt + 1))); continue }
      throw err
    }
  }
  throw new Error('Token exchange retries exhausted')
}

async function getGoogleUserInfo(accessToken: string) {
  for (let attempt = 0; attempt <= 3; attempt++) {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } })
      if (!response.ok && response.status >= 500 && attempt < 3) { await new Promise(r => setTimeout(r, 2000 * (attempt + 1))); continue }
      if (!response.ok) throw new Error('Failed to fetch user info')
      return await response.json()
    } catch (err) {
      if (attempt < 3) { await new Promise(r => setTimeout(r, 2000 * (attempt + 1))); continue }
      throw err
    }
  }
  throw new Error('User info retries exhausted')
}

async function processGoogleUser(userInfo: Record<string, unknown>, role: string) {
  const googleEmail = userInfo.email as string
  const googleName = (userInfo.name as string) || ''
  const googlePicture = (userInfo.picture as string) || ''
  const googleSub = (userInfo.id as string) || ''
  if (!googleEmail) return { success: false as const, message: 'Google account से email नहीं मिला।' }

  const existingUser = await db.user.findUnique({ where: { email: googleEmail.toLowerCase().trim() } })

  if (existingUser) {
    if (existingUser.role !== role) {
      const roleMap: Record<string, string> = { worker: 'मजदूर', farmer: 'किसान', admin: 'एडमिन' }
      return { success: false as const, message: `यह खाता ${roleMap[existingUser.role] || existingUser.role} का है।`, userRole: existingUser.role }
    }
    if (!existingUser.isActive) return { success: false as const, message: 'Account deactivated.' }

    let profileData: Record<string, unknown> | null = null
    if (existingUser.role === 'worker') {
      profileData = await db.worker.findUnique({ where: { userId: existingUser.id }, include: { skills: { include: { skill: { select: { id: true, nameHindi: true, nameEnglish: true, category: true } } } } } })
    } else if (existingUser.role === 'farmer') {
      profileData = await db.farmer.findUnique({ where: { userId: existingUser.id } })
    }
    if (!existingUser.profilePhoto && googlePicture) {
      await db.user.update({ where: { id: existingUser.id }, data: { profilePhoto: googlePicture } })
      existingUser.profilePhoto = googlePicture
    }
    const { password: _pwd, ...userWithoutPassword } = existingUser
    return { success: true as const, data: { user: { ...userWithoutPassword, profilePhoto: existingUser.profilePhoto || googlePicture }, profile: profileData, isNewUser: false } }
  }

  if (role === 'admin') {
    const lowerEmail = googleEmail.toLowerCase().trim()
    if (lowerEmail !== SUPER_ADMIN_EMAIL) {
      const allowedAdmin = await db.$queryRawUnsafe<{ id: string }[]>('SELECT id FROM AdminEmail WHERE email = ? AND isActive = 1', lowerEmail)
      if (!allowedAdmin || allowedAdmin.length === 0) return { success: false as const, message: '⚠️ एडमिन रजिस्ट्रेशन अनुमत नहीं।' }
    } else {
      const existing = await db.$queryRawUnsafe<{ id: string }[]>('SELECT id FROM AdminEmail WHERE email = ?', SUPER_ADMIN_EMAIL)
      if (!existing || existing.length === 0) await db.$executeRawUnsafe('INSERT INTO AdminEmail (id, email, addedBy, isActive) VALUES (?, ?, ?, 1)', `super-${Date.now()}`, SUPER_ADMIN_EMAIL, 'SYSTEM')
    }
  }

  const nameParts = googleName.trim().split(/\s+/)
  const firstName = nameParts[0] || 'Google'
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User'
  const uniquePhone = `g_${Date.now()}_${googleSub.slice(0, 6)}`

  const newUser = await db.user.create({ data: { email: googleEmail.toLowerCase().trim(), password: null, firstName, lastName, gender: 'male', phone: uniquePhone, role, profilePhoto: googlePicture || null, isActive: true } })

  let profileData: Record<string, unknown> | null = null
  if (role === 'worker') {
    const worker = await db.worker.create({ data: { userId: newUser.id, hourlyRate: 0, dailyRate: 0, bio: null, experience: null, state: '', district: '', block: null, village: null, wardNo: null, pincode: null, isAvailable: true } })
    profileData = await db.worker.findUnique({ where: { id: worker.id }, include: { skills: { include: { skill: { select: { id: true, nameHindi: true, nameEnglish: true, category: true } } } } } })
  } else if (role === 'farmer') {
    const farmer = await db.farmer.create({ data: { userId: newUser.id, farmName: null, farmType: null, state: '', district: '', block: null, village: null, wardNo: null, pincode: null } })
    profileData = await db.farmer.findUnique({ where: { id: farmer.id } })
  }

  const { password: _pwd2, ...userWithoutPassword } = newUser
  return { success: true as const, data: { user: userWithoutPassword, profile: profileData, isNewUser: true } }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, state, redirectUri } = body
    if (!code || !redirectUri) return NextResponse.json({ success: false, message: 'Code required.' }, { status: 400 })

    let role = 'worker'
    let codeVerifier = ''
    if (state) {
      try {
        const d = JSON.parse(Buffer.from(state, 'base64url').toString())
        role = d.role || 'worker'
        codeVerifier = d.v || ''
      } catch {
        // ignore malformed state
      }
    }

    const tokens = await exchangeCodeForTokens(code, redirectUri, codeVerifier)
    const userInfo = await getGoogleUserInfo(tokens.access_token)
    const result = await processGoogleUser(userInfo, role)

    if (!result.success) return NextResponse.json({ success: false, message: result.message })

    const sessionToken = `oauth_${Date.now()}_${Math.random().toString(36).slice(2)}`
    getGoogleSessions().set(sessionToken, { user: result.data.user, profile: result.data.profile, isNewUser: result.data.isNewUser, expires: Date.now() + 180 * 1000 })

    return NextResponse.json({ success: true, data: { token: sessionToken, user: result.data.user, isNewUser: result.data.isNewUser } })
  } catch (error: unknown) {
    console.error('Google exchange error:', error)
    return NextResponse.json({ success: false, message: error instanceof Error ? error.message : 'OAuth विफल।' }, { status: 500 })
  }
}
