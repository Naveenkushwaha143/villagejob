'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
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
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-100 dark:bg-emerald-900/30 rounded-full opacity-40 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-100 dark:bg-amber-900/30 rounded-full opacity-40 blur-3xl" />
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
                    w-full flex flex-col cursor-pointer transition-all duration-300
                    ${role.borderColor}
                    ${role.hoverBorder}
                    hover:shadow-lg ${role.shadowColor}
                    hover:-translate-y-1.5
                    dark:bg-card
                    group
                  `}
                >
                  <CardContent className="p-5 flex flex-col items-center text-center gap-3 flex-1">
                    {/* Icon Circle */}
                    <div className={`
                      w-14 h-14 rounded-xl bg-gradient-to-br ${role.bg}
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
