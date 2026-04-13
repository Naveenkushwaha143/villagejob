'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'

function GoogleCallbackContent() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Google से लॉगिन हो रहा है...')
  const handledRef = useRef(false)

  useEffect(() => {
    if (handledRef.current) return
    handledRef.current = true

    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')
    const errorDesc = searchParams.get('error_description')

    if (error) {
      requestAnimationFrame(() => {
        setStatus('error')
        setMessage(errorDesc || error || 'Google login रद्द हो गया।')
        const msg = errorDesc || error || 'Google login रद्द हो गया।'
        setTimeout(() => { window.location.href = `/?google_error=${encodeURIComponent(msg)}` }, 2000)
      })
      return
    }

    if (!code) {
      requestAnimationFrame(() => {
        setStatus('error')
        setMessage('Authorization code नहीं मिला।')
        setTimeout(() => { window.location.href = '/?google_error=no_code' }, 2000)
      })
      return
    }

    const redirectUri = `${window.location.origin}/google-callback`

    async function exchangeCode() {
      try {
        const res = await fetch('/api/auth/google/exchange', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, state, redirectUri }),
        })
        const data = await res.json()

        if (data.success) {
          requestAnimationFrame(() => {
            setStatus('success')
            setMessage('लॉगिन सफल! डैशबोर्ड पर जा रहे हैं...')
          })
          if (data.data.token) {
            setTimeout(() => { window.location.href = `/?google_auth=${data.data.token}` }, 800)
          }
        } else {
          requestAnimationFrame(() => {
            setStatus('error')
            setMessage(data.message || 'Google login विफल।')
          })
          setTimeout(() => {
            window.location.href = `/?google_error=${encodeURIComponent(data.message || 'Google login विफल।')}`
          }, 2000)
        }
      } catch {
        requestAnimationFrame(() => {
          setStatus('error')
          setMessage('कुछ गलत हो गया। पुनः प्रयास करें।')
        })
        setTimeout(() => {
          window.location.href = '/?google_error=Network+error'
        }, 2000)
      }
    }

    exchangeCode()
  }, [searchParams])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center p-8">
        {status === 'loading' && (
          <>
            <Loader2 className="w-16 h-16 text-emerald-600 animate-spin mx-auto mb-6" />
            <h1 className="text-xl font-bold text-foreground mb-2">Google से लॉगिन हो रहा है...</h1>
            <p className="text-sm text-muted-foreground">कृपया प्रतीक्षा करें</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <h1 className="text-xl font-bold text-foreground mb-2">लॉगिन सफल!</h1>
            <p className="text-sm text-muted-foreground">डैशबोर्ड पर redirect हो रहे हैं...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </div>
            <h1 className="text-xl font-bold text-foreground mb-2">त्रुटि</h1>
            <p className="text-sm text-red-500 max-w-sm">{message}</p>
            <p className="text-xs text-muted-foreground mt-4">ऑटो redirect हो रहा है...</p>
          </>
        )}
      </div>
    </div>
  )
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-emerald-600 animate-spin" />
        </div>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  )
}
