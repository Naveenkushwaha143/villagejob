'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuthStore } from '@/store/auth-store'
import { useToast } from '@/hooks/use-toast'
import { Eye, EyeOff, LogIn, Sprout, HardHat, ShieldCheck, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react'

interface LoginViewProps {
  onSwitchToRegister: () => void
  onLoginSuccess: () => void
  initialError?: string
}

export default function LoginView({ onSwitchToRegister, onLoginSuccess, initialError }: LoginViewProps) {
  const [role, setRole] = useState('worker')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(initialError || '')
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [googleRedirectUri, setGoogleRedirectUri] = useState('')
  const [showGoogleSetup, setShowGoogleSetup] = useState(false)
  const { login } = useAuthStore()
  const { toast } = useToast()

  // Fetch redirect URI for setup guide
  useEffect(() => {
    fetch('/api/auth/google/authorize?role=worker&debug=1')
      .then(res => res.json())
      .then(data => { if (data.redirectUri) setGoogleRedirectUri(data.redirectUri) })
      .catch(() => {})
  }, [])

  // Google OAuth redirect
  const handleGoogleSignIn = () => {
    setError('')
    window.location.href = `/api/auth/google/authorize?role=${encodeURIComponent(role)}`
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('कृपया ईमेल और पासवर्ड दोनों दर्ज करें')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      })
      const data = await res.json()

      if (data.success) {
        login(data.data.user, data.data.profile)
        setShowSuccessPopup(true)
        toast({ title: 'लॉगिन सफल! ✅', description: `वापसी पर स्वागत, ${data.data.user.firstName}`, variant: 'default' })
        setTimeout(() => { onLoginSuccess() }, 1500)
      } else {
        setError(data.message || 'लॉगिन विफल। कृपया पुनः प्रयास करें।')
      }
    } catch {
      setError('कुछ गलत हो गया। कृपया अपना कनेक्शन जांचें।')
    } finally {
      setIsLoading(false)
    }
  }

  const roleConfig: Record<string, { label: string; hindi: string; icon: React.ReactNode }> = {
    farmer: { label: 'Farmer', hindi: 'किसान', icon: <Sprout className="size-4" /> },
    worker: { label: 'Worker', hindi: 'मजदूर', icon: <HardHat className="size-4" /> },
    admin: { label: 'Admin', hindi: 'एडमिन', icon: <ShieldCheck className="size-4" /> },
  }

  const currentRole = roleConfig[role]

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-cyan-50 via-emerald-50 to-lime-100 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950 p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-200 dark:bg-cyan-900/30 rounded-full opacity-50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-lime-200 dark:bg-emerald-900/30 rounded-full opacity-50 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 bg-fuchsia-100 dark:bg-teal-900/20 rounded-full opacity-30 blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-600 text-white mb-4 shadow-lg dark:shadow-emerald-900/20">
            <Sprout className="size-8" />
          </div>
          <h1 className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">गाँव रोज़गार</h1>
          <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">गाँव रोज़गार पोर्टल</p>
        </div>

        <Card className="shadow-2xl border-white/70 bg-white/85 dark:bg-card/90 backdrop-blur-md dark:border-emerald-800/40">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl text-gray-800 dark:text-gray-100">वापसी पर स्वागत है</CardTitle>
            <CardDescription>जारी रखने के लिए अपने खाते में लॉगिन करें</CardDescription>
          </CardHeader>

          <CardContent className="pt-4">
            {/* Role Selector */}
            <Tabs value={role} onValueChange={setRole} className="mb-4">
              <TabsList className="grid w-full grid-cols-3 h-11">
                {(Object.keys(roleConfig) as string[]).map((r) => (
                  <TabsTrigger key={r} value={r} className="flex items-center gap-1.5 text-xs sm:text-sm data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:dark:bg-emerald-600">
                    {roleConfig[r].icon}
                    <span className="hidden sm:inline">{roleConfig[r].hindi}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="hover-chroma w-full h-11 flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium transition-colors mb-2"
            >
              <svg className="size-4 shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google से साइन इन करें
            </button>

            {/* Google Setup Guide */}
            {googleRedirectUri && (
              <div className="mb-3">
                <button type="button" onClick={() => setShowGoogleSetup(!showGoogleSetup)} className="hover-chroma text-[10px] text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1 mx-auto">
                  <AlertTriangle className="w-3 h-3" />
                  Google Login Setup Guide
                  <span className="text-[9px]">{showGoogleSetup ? '▲' : '▼'}</span>
                </button>
                {showGoogleSetup && (
                  <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-lg text-[11px] text-amber-800 dark:text-amber-300 space-y-2">
                    <p className="font-semibold">⚙️ Google Cloud Console में ये add करें:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Google Cloud Console → APIs & Services → Credentials जाएं</li>
                      <li>अपना OAuth 2.0 Client ID click करें</li>
                      <li><strong>Authorized redirect URIs</strong> में ये URL add करें:</li>
                    </ol>
                    <div className="bg-white dark:bg-gray-900 p-2 rounded border break-all font-mono text-[10px] select-all">{googleRedirectUri}</div>
                    <p className="mt-1">OAuth consent screen → <strong>Testing</strong> mode रखें → Test Users में email add करें</p>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 text-sm rounded-lg p-3 flex items-start gap-2 mb-3">
                <span className="text-red-500 mt-0.5">●</span>
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-3 text-muted-foreground">या ईमेल से लॉगिन करें</span></div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">ईमेल पता</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} className="h-11" />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">पासवर्ड</Label>
                <div className="relative">
                  <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="अपना पासवर्ड दर्ज करें" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} className="h-11 pr-10" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="hover-chroma absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <Button type="submit" className="w-full h-11 bg-linear-to-r from-cyan-600 via-emerald-600 to-lime-500 hover:from-cyan-700 hover:via-emerald-700 hover:to-lime-600 text-white font-medium" disabled={isLoading}>
                {isLoading ? (
                  <><Loader2 className="size-4 animate-spin" /> लॉगिन हो रहा है...</>
                ) : (
                  <><LogIn className="size-4" /> {currentRole.hindi} के रूप में लॉगिन</>
                )}
              </Button>
            </form>
          </CardContent>

          {role === 'admin' && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-lg p-3 mb-4 mx-4">
              <p className="text-xs text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                <span>एडमिन रजिस्ट्रेशन सीमित है। केवल अधिकृत ईमेल ही एडमिन बन सकते हैं।</span>
              </p>
            </div>
          )}

          <CardFooter className="justify-center border-t pt-4">
            <p className="text-sm text-muted-foreground">
              खाता नहीं है?{' '}
              <button onClick={onSwitchToRegister} className="hover-chroma text-emerald-600 dark:text-emerald-400 font-medium hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline">रजिस्टर करें</button>
            </p>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">गाँवों को अवसरों से जोड़ रहे हैं</p>
      </div>

      {/* Login Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-card rounded-2xl shadow-2xl p-8 max-w-sm mx-4 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">लॉगिन सफल! 🎉</h2>
            <p className="text-sm text-muted-foreground mb-1">आपका लॉगिन सफल रहा है</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-4">डैशबोर्ड पर जा रहे हैं...</p>
            <div className="flex items-center justify-center gap-1.5">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
