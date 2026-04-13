import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com'

// In-memory session store via globalThis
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

// Cleanup expired sessions
if (typeof globalThis !== 'undefined' && !(globalThis as Record<string, unknown>).__googleSessionCleanup) {
  (globalThis as Record<string, unknown>).__googleSessionCleanup = true
  setInterval(() => {
    const sessions = getGoogleSessions()
    const now = Date.now()
    for (const [key, val] of sessions) {
      if (val.expires < now) sessions.delete(key)
    }
  }, 5 * 60 * 1000)
}

// Helper: fetch with retry for "function pending state" errors
async function fetchWithRetry(url: string, options: RequestInit, retries = 3, delay = 2000): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, options)
      
      // If it's a network error or server error, retry
      if (!response.ok && response.status >= 500 && attempt < retries) {
        console.log(`Retry ${attempt + 1}/${retries}: ${response.status} for ${url}`)
        await new Promise(r => setTimeout(r, delay * (attempt + 1)))
        continue
      }
      
      return response
    } catch (err) {
      // Network error — retry
      if (attempt < retries) {
        console.log(`Retry ${attempt + 1}/${retries}: Network error for ${url}`)
        await new Promise(r => setTimeout(r, delay * (attempt + 1)))
        continue
      }
      throw err
    }
  }
  throw new Error('All retries failed')
}

// Exchange authorization code for tokens
async function exchangeCodeForTokens(code: string, redirectUri: string, codeVerifier?: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!clientId) {
    throw new Error('Google Client ID not configured')
  }
  if (!clientSecret) {
    throw new Error('GOOGLE_CLIENT_SECRET missing. Google Cloud Console se OAuth Client Secret lekar .env.local me set karein.')
  }

  const body = new URLSearchParams({
    code,
    client_id: clientId,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  })
  body.set('client_secret', clientSecret)
  if (codeVerifier) body.set('code_verifier', codeVerifier)

  const tokenResponse = await fetchWithRetry('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!tokenResponse.ok) {
    const errorData = await tokenResponse.text()
    console.error('Token exchange failed:', errorData)
    throw new Error('Google token exchange failed')
  }

  return await tokenResponse.json()
}

// Get user info from Google
async function getGoogleUserInfo(accessToken: string) {
  const response = await fetchWithRetry('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch Google user info')
  }

  return await response.json()
}

// Process user creation/login
async function processGoogleUser(userInfo: Record<string, unknown>, role: string) {
  const googleEmail = userInfo.email as string
  const googleName = (userInfo.name as string) || ''
  const googlePicture = (userInfo.picture as string) || ''
  const googleSub = (userInfo.id as string) || ''

  if (!googleEmail) {
    return { success: false as const, message: 'Google account से email नहीं मिला।' }
  }

  const existingUser = await db.user.findUnique({
    where: { email: googleEmail.toLowerCase().trim() },
  })

  if (existingUser) {
    if (existingUser.role !== role) {
      const roleMap: Record<string, string> = { worker: 'मजदूर', farmer: 'किसान', admin: 'एडमिन' }
      return {
        success: false as const,
        message: `यह खाता ${roleMap[existingUser.role] || existingUser.role} का है। कृपया ${roleMap[existingUser.role] || existingUser.role} लॉगिन से लॉगिन करें।`,
        userRole: existingUser.role,
      }
    }

    if (!existingUser.isActive) {
      return { success: false as const, message: 'Account deactivated. कृपया support से संपर्क करें।' }
    }

    let profileData: Record<string, unknown> | null = null
    if (existingUser.role === 'worker') {
      profileData = await db.worker.findUnique({
        where: { userId: existingUser.id },
        include: { skills: { include: { skill: { select: { id: true, nameHindi: true, nameEnglish: true, category: true } } } } },
      })
    } else if (existingUser.role === 'farmer') {
      profileData = await db.farmer.findUnique({ where: { userId: existingUser.id } })
    }

    if (!existingUser.profilePhoto && googlePicture) {
      await db.user.update({ where: { id: existingUser.id }, data: { profilePhoto: googlePicture } })
      existingUser.profilePhoto = googlePicture
    }

    const { password: _pwd, ...userWithoutPassword } = existingUser
    return {
      success: true as const,
      data: { user: { ...userWithoutPassword, profilePhoto: existingUser.profilePhoto || googlePicture }, profile: profileData, isNewUser: false },
    }
  }

  // Admin check
  if (role === 'admin') {
    const lowerEmail = googleEmail.toLowerCase().trim()
    if (lowerEmail !== SUPER_ADMIN_EMAIL) {
      const allowedAdmin = await db.$queryRawUnsafe<{ id: string; email: string; isActive: number }[]>(
        'SELECT id, email, isActive FROM AdminEmail WHERE email = ? AND isActive = 1', lowerEmail
      )
      if (!allowedAdmin || allowedAdmin.length === 0) {
        return { success: false as const, message: '⚠️ एडमिन रजिस्ट्रेशन अनुमत नहीं।' }
      }
    } else {
      const existing = await db.$queryRawUnsafe<{ id: string }[]>('SELECT id FROM AdminEmail WHERE email = ?', SUPER_ADMIN_EMAIL)
      if (!existing || existing.length === 0) {
        await db.$executeRawUnsafe('INSERT INTO AdminEmail (id, email, addedBy, isActive) VALUES (?, ?, ?, 1)', `super-${Date.now()}`, SUPER_ADMIN_EMAIL, 'SYSTEM')
      }
    }
  }

  const nameParts = googleName.trim().split(/\s+/)
  const firstName = nameParts[0] || 'Google'
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User'
  const uniquePhone = `g_${Date.now()}_${googleSub.slice(0, 6)}`

  const newUser = await db.user.create({
    data: {
      email: googleEmail.toLowerCase().trim(),
      password: null,
      firstName, lastName,
      gender: 'male',
      phone: uniquePhone,
      role,
      profilePhoto: googlePicture || null,
      isActive: true,
    },
  })

  let profileData: Record<string, unknown> | null = null
  if (role === 'worker') {
    const worker = await db.worker.create({
      data: { userId: newUser.id, hourlyRate: 0, dailyRate: 0, bio: null, experience: null, state: '', district: '', block: null, village: null, wardNo: null, pincode: null, isAvailable: true },
    })
    profileData = await db.worker.findUnique({ where: { id: worker.id }, include: { skills: { include: { skill: { select: { id: true, nameHindi: true, nameEnglish: true, category: true } } } } } })
  } else if (role === 'farmer') {
    const farmer = await db.farmer.create({
      data: { userId: newUser.id, farmName: null, farmType: null, state: '', district: '', block: null, village: null, wardNo: null, pincode: null },
    })
    profileData = await db.farmer.findUnique({ where: { id: farmer.id } })
  }

  const { password: _pwd2, ...userWithoutPassword } = newUser
  return { success: true as const, data: { user: userWithoutPassword, profile: profileData, isNewUser: true } }
}

// GET — OAuth2 callback: Google redirects here with ?code=...&state=...
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const code = searchParams.get('code')
    const stateParam = searchParams.get('state')
    const error = searchParams.get('error')

    if (error) {
      const errorDesc = searchParams.get('error_description') || error
      console.error('Google OAuth error:', error, errorDesc)
      return NextResponse.redirect(new URL(`/?google_error=${encodeURIComponent('Google login रद्द हो गया।')}`, request.url))
    }

    if (!code) {
      return NextResponse.redirect(new URL('/?google_error=no_code', request.url))
    }

    // Decode state to get role
    let role = 'worker'
    let codeVerifier = ''
    if (stateParam) {
      try {
        const stateData = JSON.parse(Buffer.from(stateParam, 'base64url').toString())
        role = stateData.role || 'worker'
        codeVerifier = stateData.v || ''
      } catch { /* use default */ }
    }

    // Build redirect_uri (must match authorize)
    const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || ''
    const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
    const customRedirectUri = process.env.GOOGLE_REDIRECT_URI

    let redirectUri: string
    if (customRedirectUri && customRedirectUri.includes('/api/auth/google/callback')) {
      redirectUri = customRedirectUri
    } else if (forwardedHost) {
      let host = forwardedHost
      if (forwardedProto === 'https' && host.endsWith(':443')) host = host.replace(':443', '')
      if (forwardedProto === 'http' && host.endsWith(':80')) host = host.replace(':80', '')
      redirectUri = `${forwardedProto}://${host}/api/auth/google/callback`
    } else {
      const url = new URL(request.url)
      redirectUri = `${url.origin}/api/auth/google/callback`
    }

    console.log('=== Google OAuth Callback ===')
    console.log('Role:', role, 'Redirect URI:', redirectUri)

    // Step 1: Exchange code for tokens (with retry)
    const tokens = await exchangeCodeForTokens(code, redirectUri, codeVerifier)

    // Step 2: Get user info (with retry)
    const userInfo = await getGoogleUserInfo(tokens.access_token)

    // Step 3: Process user
    const result = await processGoogleUser(userInfo, role)

    if (!result.success) {
      const errorMsg = encodeURIComponent(result.message || 'Google auth विफल।')
      return NextResponse.redirect(new URL(`/?google_error=${errorMsg}&google_role=${result.userRole || ''}`, request.url))
    }

    // Step 4: Store session in memory
    const sessionToken = `oauth_${Date.now()}_${Math.random().toString(36).slice(2)}`
    getGoogleSessions().set(sessionToken, {
      user: result.data.user,
      profile: result.data.profile,
      isNewUser: result.data.isNewUser,
      expires: Date.now() + 120 * 1000,
    })

    // Step 5: Redirect to home with session token
    const origin = forwardedProto && forwardedHost ? `${forwardedProto}://${forwardedHost}` : new URL(request.url).origin
    return NextResponse.redirect(`${origin}/?google_auth=${sessionToken}`)
  } catch (error: unknown) {
    console.error('Google OAuth callback error:', error)
    const message = error instanceof Error ? error.message : 'OAuth callback विफल।'
    const origin = request.headers.get('x-forwarded-proto') && request.headers.get('x-forwarded-host')
      ? `${request.headers.get('x-forwarded-proto')}://${request.headers.get('x-forwarded-host')}`
      : new URL(request.url).origin
    return NextResponse.redirect(new URL(`/?google_error=${encodeURIComponent(message)}`, origin))
  }
}
