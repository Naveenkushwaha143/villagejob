'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Eye, EyeOff, ShieldCheck, ArrowLeft, Loader2, AlertTriangle } from 'lucide-react'

interface AdminRegisterViewProps {
  onBack: () => void
  onRegisterSuccess: () => void
}

export default function AdminRegisterView({ onBack, onRegisterSuccess }: AdminRegisterViewProps) {
  const { toast } = useToast()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: 'male',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!form.firstName.trim()) {
      setError('कृपया पहला नाम दर्ज करें')
      return
    }
    if (!form.lastName.trim()) {
      setError('कृपया अंतिम नाम दर्ज करें')
      return
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('कृपया मान्य ईमेल दर्ज करें')
      return
    }
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) {
      setError('कृपया 10 अंकों का फ़ोन नंबर दर्ज करें')
      return
    }
    if (!form.password || form.password.length < 6) {
      setError('पासवर्ड कम से कम 6 अक्षर का होना चाहिए')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('पासवर्ड मेल नहीं खा रहे')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          role: 'admin',
        }),
      })
      const data = await res.json()

      if (data.success) {
        toast({
          title: '✅ एडमिन रजिस्ट्रेशन सफल!',
          description: 'एडमिन खाता बन गया। अब लॉगिन करें।',
        })
        onRegisterSuccess()
      } else {
        if (data.errors?.email) {
          setError(data.errors.email)
        } else {
          setError(data.message || 'रजिस्ट्रेशन विफल। कृपया पुनः प्रयास करें।')
        }
      }
    } catch {
      setError('कुछ गलत हो गया। कृपया अपना कनेक्शन जांचें।')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-amber-100 dark:bg-amber-900/30 rounded-full opacity-40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-red-100 dark:bg-red-900/30 rounded-full opacity-40 blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="size-4" />
          वापस जाएं
        </button>

        {/* Logo & Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-600 text-white mb-4 shadow-lg dark:shadow-amber-900/20">
            <ShieldCheck className="size-8" />
          </div>
          <h1 className="text-2xl font-bold text-amber-800 dark:text-amber-300">
            एडमिन रजिस्ट्रेशन
          </h1>
          <p className="text-sm text-muted-foreground mt-1">गाँव रोज़गार पोर्टल</p>
        </div>

        {/* Warning Notice */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 mb-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-800 dark:text-amber-300">⚠️ एडमिन रजिस्ट्रेशन सीमित है</p>
              <p className="text-amber-700 dark:text-amber-400 mt-1">
                केवल अधिकृत ईमेल पते ही एडमिन के रूप में रजिस्टर कर सकते हैं। आपका ईमेल पहले से वेरिफ़ाइड होना चाहिए।
              </p>
            </div>
          </div>
        </div>

        <Card className="shadow-xl border-amber-100 dark:bg-card dark:border-amber-800/40">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl text-gray-800 dark:text-gray-100">एडमिन खाता बनाएं</CardTitle>
            <CardDescription>अधिकृत ईमेल से एडमिन के रूप में रजिस्टर करें</CardDescription>
          </CardHeader>

          <CardContent className="pt-4">
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 text-sm rounded-lg p-3 flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">●</span>
                  {error}
                </div>
              )}

              {/* Name Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="firstName">पहला नाम</Label>
                  <Input
                    id="firstName"
                    placeholder="पहला नाम"
                    value={form.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    disabled={isLoading}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">अंतिम नाम</Label>
                  <Input
                    id="lastName"
                    placeholder="अंतिम नाम"
                    value={form.lastName}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    disabled={isLoading}
                    className="h-11"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">ईमेल पता (अधिकृत)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  disabled={isLoading}
                  className="h-11"
                />
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  * यह ईमेल पहले से एडमिन एक्सेस के लिए अधिकृत होना चाहिए
                </p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">फ़ोन नंबर</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">+91</span>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="10 अंकों का नंबर"
                    value={form.phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10)
                      updateField('phone', val)
                    }}
                    disabled={isLoading}
                    className="h-11 pl-12"
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <Label>लिंग</Label>
                <div className="flex gap-3">
                  {[
                    { value: 'male', label: 'पुरुष' },
                    { value: 'female', label: 'महिला' },
                    { value: 'other', label: 'अन्य' },
                  ].map((g) => (
                    <button
                      key={g.value}
                      type="button"
                      onClick={() => updateField('gender', g.value)}
                      className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                        form.gender === g.value
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                          : 'border-border bg-card hover:border-amber-300 dark:hover:border-amber-700 text-muted-foreground'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">पासवर्ड</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="कम से कम 6 अक्षर"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    disabled={isLoading}
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">पासवर्ड की पुष्टि</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="पासवर्ड दोबारा दर्ज करें"
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  disabled={isLoading}
                  className="h-11"
                />
              </div>

              {/* Register Button */}
              <Button
                type="submit"
                className="w-full h-11 bg-amber-600 hover:bg-amber-700 dark:hover:bg-amber-500 text-white font-medium"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    रजिस्टर हो रहा है...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="size-4" />
                    एडमिन के रूप में रजिस्टर करें
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t pt-4">
            <p className="text-sm text-muted-foreground">
              पहले से खाता है?{' '}
              <button
                onClick={onBack}
                className="text-amber-600 dark:text-amber-400 font-medium hover:text-amber-700 dark:hover:text-amber-300 hover:underline"
              >
                लॉगिन करें
              </button>
            </p>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          एडमिन रजिस्ट्रेशन सिर्फ़ अधिकृत ईमेल के लिए है
        </p>
      </div>
    </div>
  )
}
