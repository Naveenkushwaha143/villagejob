import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'crypto'

function toBase64Url(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input)
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

// OAuth2 Authorization Code Flow - Step 1: Redirect to Google's consent screen
export async function GET(request: NextRequest) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID
    if (!clientId) {
      return NextResponse.redirect(new URL('/?google_error=Google Client ID configure नहीं है।', request.url))
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role') || 'worker'
    const debug = searchParams.get('debug')

    // Build the redirect_uri using forwarded headers (Caddy proxy aware)
    const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || ''
    const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
    
    let redirectUri: string
    
    const customRedirectUri = process.env.GOOGLE_REDIRECT_URI
    if (customRedirectUri) {
      redirectUri = customRedirectUri
    } else if (forwardedHost) {
      let host = forwardedHost
      if (forwardedProto === 'https' && host.endsWith(':443')) host = host.replace(':443', '')
      if (forwardedProto === 'http' && host.endsWith(':80')) host = host.replace(':80', '')
      redirectUri = `${forwardedProto}://${host}/google-callback`
    } else {
      const url = new URL(request.url)
      redirectUri = `${url.origin}/google-callback`
    }

    // Debug mode: return JSON info instead of redirecting
    if (debug) {
      return NextResponse.json({
        redirectUri,
        forwardedHost,
        forwardedProto,
        role,
        clientId,
        note: 'Google Cloud Console → Authorized redirect URIs में add करें',
      })
    }

    console.log('=== Google OAuth Authorize ===')
    console.log('Redirect URI:', redirectUri)

    // PKCE support so OAuth can work even when client secret is unavailable.
    const codeVerifier = toBase64Url(randomBytes(64))
    const codeChallenge = toBase64Url(createHash('sha256').update(codeVerifier).digest())

    // Generate state parameter (includes role)
    const state = Buffer.from(JSON.stringify({
      role,
      v: codeVerifier,
      nonce: Date.now().toString(36) + Math.random().toString(36).slice(2),
    })).toString('base64url')

    // Build Google OAuth authorization URL
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('client_id', clientId)
    authUrl.searchParams.set('redirect_uri', redirectUri)
    authUrl.searchParams.set('scope', 'openid email profile')
    authUrl.searchParams.set('state', state)
    authUrl.searchParams.set('code_challenge', codeChallenge)
    authUrl.searchParams.set('code_challenge_method', 'S256')
    authUrl.searchParams.set('access_type', 'offline')
    authUrl.searchParams.set('prompt', 'consent')

    return NextResponse.redirect(authUrl.toString())
  } catch (error: unknown) {
    console.error('Google authorize error:', error)
    return NextResponse.redirect(new URL('/?google_error=OAuth authorize विफल।', request.url))
  }
}
