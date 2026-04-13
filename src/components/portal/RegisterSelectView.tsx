'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HardHat, Sprout, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react'

interface RegisterSelectViewProps {
  onSelectRole: (role: string) => void
  onBack: () => void
}

const roles = [
  {
    key: 'worker',
    title: 'मजदूर',
    subtitle: 'Worker',
    description: 'राज मिस्त्री, बढ़ई, प्लंबर, बिजली मिस्त्री, पेंटर — सभी कारीगर',
    icon: HardHat,
    bg: 'from-emerald-500 to-green-600',
    borderColor: 'border-emerald-200 dark:border-emerald-700',
    hoverBorder: 'hover:border-emerald-500 dark:hover:border-emerald-500',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    shadowColor: 'hover:shadow-emerald-200/60 dark:hover:shadow-emerald-900/60',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-900/30',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    key: 'farmer',
    title: 'किसान',
    subtitle: 'Farmer',
    description: 'खेती, डेयरी, पोल्ट्री, मछली पालन — सभी किसान भाई',
    icon: Sprout,
    bg: 'from-amber-500 to-orange-500',
    borderColor: 'border-amber-200 dark:border-amber-700',
    hoverBorder: 'hover:border-amber-500 dark:hover:border-amber-500',
    textColor: 'text-amber-600 dark:text-amber-400',
    shadowColor: 'hover:shadow-amber-200/60 dark:hover:shadow-amber-900/60',
    badgeBg: 'bg-amber-100 dark:bg-amber-900/30',
    badgeText: 'text-amber-700 dark:text-amber-300',
  },
  {
    key: 'admin',
    title: 'एडमिन',
    subtitle: 'Admin',
    description: 'पोर्टल प्रबंधन और निगरानी — सिर्फ़ अधिकृत ईमेल',
    icon: ShieldCheck,
    bg: 'from-red-500 to-rose-600',
    borderColor: 'border-red-200 dark:border-red-700',
    hoverBorder: 'hover:border-red-500 dark:hover:border-red-500',
    textColor: 'text-red-600 dark:text-red-400',
    shadowColor: 'hover:shadow-red-200/60 dark:hover:shadow-red-900/60',
    badgeBg: 'bg-red-100 dark:bg-red-900/30',
    badgeText: 'text-red-700 dark:text-red-300',
    warningBg: 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50',
    warningText: 'text-amber-700 dark:text-amber-400',
  },
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
}

export default function RegisterSelectView({ onSelectRole, onBack }: RegisterSelectViewProps) {
  const [googleRole, setGoogleRole] = useState('worker')

  const handleGoogleSignUp = () => {
    window.location.href = `/api/auth/google/authorize?role=${encodeURIComponent(googleRole)}`
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-rose-50 via-amber-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950 px-4 py-8">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-100 dark:bg-cyan-900/30 rounded-full opacity-50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-100 dark:bg-amber-900/30 rounded-full opacity-50 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 bg-fuchsia-100 dark:bg-teal-900/20 rounded-full opacity-35 blur-3xl" />
      </div>

      <div className="w-full max-w-4xl relative">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
        >
          <ArrowLeft className="size-4" />
          वापस जाएं
        </button>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-1.5">
            रजिस्टर करें
          </h1>
          <p className="text-muted-foreground text-sm">
            अपनी भूमिका चुनें और गाँव रोज़गार पोर्टल से जुड़ें
          </p>
        </motion.div>

        {/* Google Sign Up Card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-6"
        >
          <Card className="border-white/70 dark:border-emerald-800/50 overflow-hidden bg-white/85 dark:bg-card/90 backdrop-blur-md shadow-xl">
            <CardContent className="p-5">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                    <svg className="size-4" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-foreground">Google से तुरंत रजिस्टर करें</h3>
                </div>
                <p className="text-xs text-muted-foreground">बस एक क्लिक में Google खाते से रजिस्टर हो जाएं</p>
              </div>

              {/* Role Tabs for Google */}
              <Tabs value={googleRole} onValueChange={setGoogleRole} className="mb-3">
                <TabsList className="grid w-full grid-cols-3 h-10">
                  <TabsTrigger value="worker" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                    <HardHat className="size-3.5" />
                    मजदूर
                  </TabsTrigger>
                  <TabsTrigger value="farmer" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-amber-500 data-[state=active]:text-white">
                    <Sprout className="size-3.5" />
                    किसान
                  </TabsTrigger>
                  <TabsTrigger value="admin" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-red-500 data-[state=active]:text-white">
                    <ShieldCheck className="size-3.5" />
                    एडमिन
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Google Sign Up Button */}
              <button
                type="button"
                onClick={handleGoogleSignUp}
                className="w-full h-11 flex items-center justify-center gap-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 font-semibold text-sm transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
              >
                <svg className="size-5 shrink-0" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google से साइन अप करें
              </button>

              <p className="text-center text-[11px] text-muted-foreground mt-2">
                Google खाते से नाम और ईमेल लिया जाएगा
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground font-medium">या मैनुअल रजिस्टर करें</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Role Cards */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5"
        >
          {roles.map((role) => {
            const Icon = role.icon
            return (
              <motion.div key={role.key} variants={item} className="flex">
                <Card
                  onClick={() => onSelectRole(role.key)}
                  className={`
                    w-full flex flex-col cursor-pointer transition-all duration-300 hover-chroma-card
                    ${role.borderColor}
                    ${role.hoverBorder}
                    hover:shadow-lg ${role.shadowColor}
                    hover:-translate-y-1.5
                    bg-white/85 dark:bg-card/90 backdrop-blur-sm
                    group
                  `}
                >
                  <CardContent className="p-5 flex flex-col items-center text-center gap-3 flex-1">
                    {/* Icon Circle */}
                    <div className={`
                      w-14 h-14 rounded-xl bg-linear-to-br ${role.bg}
                      flex items-center justify-center shadow-lg
                      group-hover:scale-110 transition-transform duration-300 shrink-0
                    `}>
                      <Icon className="size-7 text-white" />
                    </div>

                    {/* Title */}
                    <div>
                      <h2 className="text-lg font-bold text-foreground leading-tight">{role.title}</h2>
                      <p className="text-[11px] text-muted-foreground">{role.subtitle}</p>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {role.description}
                    </p>

                    {/* Admin Warning */}
                    {role.key === 'admin' && (
                      <div className={`w-full rounded-md p-1.5 ${role.warningBg}`}>
                        <p className={`text-[10px] font-medium ${role.warningText}`}>
                          ⚠️ सिर्फ़ अधिकृत ईमेल
                        </p>
                      </div>
                    )}

                    {/* Spacer to push button down */}
                    <div className="flex-1" />

                    {/* Action Button */}
                    <button className={`
                      w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold
                      ${role.badgeBg} ${role.badgeText}
                      group-hover:opacity-90 transition-all duration-300
                    `}>
                      <span>{role.title} रजिस्टर करें</span>
                      <ArrowRight className="size-3.5" />
                    </button>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Login Link */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          पहले से खाता है?{' '}
          <button
            onClick={onBack}
            className="text-emerald-600 dark:text-emerald-400 font-medium hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline"
          >
            लॉगिन करें
          </button>
        </p>
      </div>
    </div>
  )
}
