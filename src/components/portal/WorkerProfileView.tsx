'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  User,
  ChevronLeft,
  Shield,
  Star,
  Eye,
  Lock,
  Sparkles,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

import { useAuthStore } from '@/store/auth-store'

// ─── Types ────────────────────────────────────────────────────────────────────

interface WorkerSkill {
  skill: {
    id: string
    nameHindi: string
    nameEnglish: string
    category: string
  }
}

interface WorkerUser {
  id: string
  firstName: string
  lastName: string
  gender: string
  age: number | null
  phone?: string
  email?: string
  profilePhoto: string | null
  isActive: boolean
}

interface WorkerDetail {
  id: string
  userId: string
  hourlyRate: number
  dailyRate: number
  bio: string | null
  experience: string | null
  state: string
  district: string
  block: string | null
  village: string | null
  wardNo: string | null
  pincode: string | null
  isAvailable: boolean
  user: WorkerUser
  skills: WorkerSkill[]
}

interface WorkerProfileViewProps {
  workerId: string
  onBack: () => void
  onLoginRequired: () => void
}

// ─── Constants ────────────────────────────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  farming: 'कृषि / Agriculture',
  construction: 'निर्माण / Construction',
  labor: 'मजदूरी / Labor',
  dailyNeeds: 'रोज़ की ज़रूरत / Daily Needs',
  driving: 'चालक / Driving',
  artisan: 'कारीगर / Artisan',
  technology: 'तकनीक / Technology',
  service: 'सेवा / Service',
  general: 'सामान्य / General',
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function WorkerProfileView({
  workerId,
  onBack,
  onLoginRequired,
}: WorkerProfileViewProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  const [worker, setWorker] = useState<WorkerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [imageDialogOpen, setImageDialogOpen] = useState(false)

  // ─── Fetch Worker ────────────────────────────────────────────────────────

  useEffect(() => {
    async function fetchWorker() {
      try {
        setLoading(true)
        setError(null)
        const params = new URLSearchParams()
        params.set('showContact', String(isAuthenticated))
        const res = await fetch(`/api/workers/${workerId}?${params.toString()}`)
        const json = await res.json()
        if (json.success) {
          setWorker(json.data)
        } else {
          setError(json.message || 'मजदूर नहीं मिला')
        }
      } catch {
        setError('मजदूर प्रोफ़ाइल लोड करने में विफल। कृपया पुनः प्रयास करें।')
      } finally {
        setLoading(false)
      }
    }
    fetchWorker()
  }, [workerId, isAuthenticated])

  // ─── Helpers ─────────────────────────────────────────────────────────────

  function getInitials(firstName: string, lastName: string) {
    return `${(firstName?.[0] || '').toUpperCase()}${(lastName?.[0] || '').toUpperCase()}`
  }

  function getFullAddress(w: WorkerDetail) {
    const parts = [
      w.village,
      w.wardNo ? `Ward ${w.wardNo}` : null,
      w.block,
      w.district,
      w.state,
      w.pincode,
    ].filter(Boolean)
    return parts.join(', ')
  }

  function getBasicLocation(w: WorkerDetail) {
    const parts = [w.district, w.state].filter(Boolean)
    return parts.join(', ')
  }

  function getContactLink(type: 'tel' | 'sms' | 'whatsapp', phone: string) {
    const cleanPhone = phone.replace(/\D/g, '')
    switch (type) {
      case 'tel':
        return `tel:+91${cleanPhone}`
      case 'sms':
        return `sms:+91${cleanPhone}`
      case 'whatsapp':
        return `https://wa.me/91${cleanPhone}`
    }
  }

  function getSkillsGrouped(skills: WorkerSkill[]) {
    const grouped: Record<string, WorkerSkill[]> = {}
    skills.forEach((ws) => {
      const cat = ws.skill.category || 'general'
      if (!grouped[cat]) grouped[cat] = []
      grouped[cat].push(ws)
    })
    return grouped
  }

  // ─── Loading State ───────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero skeleton */}
        <div className="h-40 sm:h-48 bg-gradient-to-br from-emerald-200 to-teal-300 dark:from-emerald-950 dark:to-teal-950" />

        {/* Back button + avatar skeleton */}
        <div className="max-w-3xl mx-auto px-4 -mt-16 sm:-mt-18">
          <Skeleton className="h-9 w-40 rounded-lg mb-2" />
          <div className="flex flex-col items-center gap-3 mt-4">
            <Skeleton className="h-32 w-32 sm:h-36 sm:w-36 rounded-full shrink-0" />
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
            <div className="flex gap-2 mt-1">
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-16 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
          </div>
        </div>

        {/* Stats skeleton */}
        <div className="max-w-3xl mx-auto px-4 mt-6">
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>

        {/* Action buttons skeleton */}
        <div className="max-w-3xl mx-auto px-4 mt-4">
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        </div>

        {/* Details skeleton */}
        <div className="max-w-3xl mx-auto px-4 mt-4 pb-8">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl mt-4" />
        </div>
      </div>
    )
  }

  // ─── Error State ─────────────────────────────────────────────────────────

  if (error || !worker) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <Button
            variant="ghost"
            className="gap-1 mb-4"
            onClick={onBack}
          >
            <ChevronLeft className="h-4 w-4" />
            वापस
          </Button>
          <Card>
            <CardContent className="p-8 text-center">
              <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <Eye className="h-8 w-8 text-red-400" />
              </div>
              <h2 className="text-lg font-semibold mb-2">
                {error || 'मजदूर नहीं मिला'}
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                जिस मजदूर की प्रोफ़ाइल आप ढूंढ रहे हैं, वह उपलब्ध नहीं है या हटा दी गई है।
              </p>
              <Button
                variant="outline"
                className="gap-2"
                onClick={onBack}
              >
                <ChevronLeft className="h-4 w-4" />
                वापस जाएं
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ─── Computed Values ─────────────────────────────────────────────────────

  const skillsGrouped = getSkillsGrouped(worker.skills)
  const hasPhone = worker.user.phone && worker.user.phone.length > 0
  const hasPhoto = !!worker.user.profilePhoto
  const skillsCount = worker.skills.length

  // ─── Main Render ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* ═══════════════════════════════════════════════════════════════════
          HERO SECTION — Gradient Background with Decorative Shapes
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700 dark:from-emerald-900 dark:via-green-950 dark:to-teal-950 h-40 sm:h-48">
        {/* Decorative translucent shapes */}
        <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-2xl" />
        <div className="absolute top-4 right-10 h-32 w-32 rounded-full bg-teal-400/10 blur-2xl" />
        <div className="absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-green-400/10 blur-xl" />

        {/* Subtle grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Back button overlaid on hero */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-white/80 hover:text-white hover:bg-white/15 rounded-lg backdrop-blur-sm"
            onClick={onBack}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">मजदूरों पर वापस जाएं</span>
            <span className="sm:hidden">वापस</span>
          </Button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          PROFILE HEADER — Overlapping Avatar + Name + Badges
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-3xl mx-auto px-4">
        <div className="-mt-16 sm:-mt-18 relative z-10">
          <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            <div className="flex flex-col items-center gap-3">
              {/* Clickable Avatar */}
              <div
                className={`relative cursor-pointer group ${hasPhoto ? 'cursor-pointer' : ''}`}
                onClick={() => {
                  if (hasPhoto) setImageDialogOpen(true)
                }}
                role={hasPhoto ? 'button' : undefined}
                tabIndex={hasPhoto ? 0 : undefined}
                onKeyDown={(e) => {
                  if (hasPhoto && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    setImageDialogOpen(true)
                  }
                }}
              >
                <div className="h-32 w-32 sm:h-36 sm:w-36 rounded-full border-4 border-white dark:border-gray-800 shadow-lg overflow-hidden bg-white dark:bg-gray-900">
                  {worker.user.profilePhoto ? (
                    <img
                      src={worker.user.profilePhoto}
                      alt={`${worker.user.firstName} ${worker.user.lastName}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-800 dark:to-teal-800">
                      <span className="text-4xl sm:text-5xl font-bold text-emerald-700 dark:text-emerald-200">
                        {getInitials(worker.user.firstName, worker.user.lastName)}
                      </span>
                    </div>
                  )}
                </div>
                {/* Click hint overlay */}
                {hasPhoto && (
                  <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
                    <Eye className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </div>
                )}
              </div>

              {/* Name */}
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground text-center mt-1">
                {worker.user.firstName} {worker.user.lastName}
              </h1>

              {/* Location */}
              <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate max-w-xs text-center">
                  {isAuthenticated ? getFullAddress(worker) : getBasicLocation(worker)}
                </span>
              </div>

              {/* Badges Row */}
              <div className="flex items-center gap-2 flex-wrap justify-center mt-1">
                {/* Availability status — glassmorphic pill */}
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border ${
                    worker.isAvailable
                      ? 'bg-emerald-500/15 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 border-amber-500/25 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      worker.isAvailable ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {worker.isAvailable ? 'खाली है ✓' : 'काम पर है ⏳'}
                </span>

                {/* Gender pill */}
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-sm border border-white/20 text-foreground">
                  <User className="h-3.5 w-3.5" />
                  {worker.user.gender === 'male'
                    ? 'पुरुष'
                    : worker.user.gender === 'female'
                      ? 'महिला'
                      : 'अन्य'}
                </span>

                {/* Age pill */}
                {worker.user.age && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-sm border border-white/20 text-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {worker.user.age} वर्ष
                  </span>
                )}

                {/* मजदूर role badge */}
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  मजदूर
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          STATS ROW — Glassmorphic Card
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-3xl mx-auto px-4 mt-6">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.1 }}>
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-5">
            <div className="flex items-center justify-around divide-x divide-emerald-200/50 dark:divide-emerald-800/50">
              {/* Skills Count */}
              <div className="flex flex-col items-center px-4 flex-1">
                <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {skillsCount}
                </span>
                <span className="text-xs font-medium text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
                  कौशल
                </span>
              </div>

              {/* Rate */}
              <div className="flex flex-col items-center px-4 flex-1">
                {(worker.hourlyRate > 0 || worker.dailyRate > 0) ? (
                  <>
                    <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                      {worker.dailyRate > 0 ? `₹${worker.dailyRate}` : `₹${worker.hourlyRate}`}
                    </span>
                    <span className="text-xs font-medium text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
                      {worker.dailyRate > 0 ? 'दर /दिन' : 'दर /घंटा'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                      बातचीत
                    </span>
                    <span className="text-xs font-medium text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
                      दर / संभावित
                    </span>
                  </>
                )}
              </div>

              {/* Experience */}
              <div className="flex flex-col items-center px-4 flex-1">
                <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {worker.experience ? (
                    <span className="text-lg">{worker.experience}</span>
                  ) : (
                    '—'
                  )}
                </span>
                <span className="text-xs font-medium text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
                  अनुभव
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          QUICK ACTION BUTTONS ROW
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-3xl mx-auto px-4 mt-4">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.15 }}>
          {isAuthenticated && hasPhone ? (
            <div className="grid grid-cols-3 gap-3">
              {/* Call Button */}
              <a
                href={getContactLink('tel', worker.user.phone!)}
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-xl p-3.5 transition-all active:scale-[0.97] shadow-sm hover:shadow-md"
              >
                <Phone className="h-5 w-5 shrink-0" />
                <div className="text-left min-w-0">
                  <div className="text-[11px] font-medium opacity-80 leading-tight">अभी कॉल करें</div>
                  <div className="font-bold text-xs truncate">+91 {worker.user.phone}</div>
                </div>
              </a>

              {/* WhatsApp Button */}
              <a
                href={getContactLink('whatsapp', worker.user.phone!)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl p-3.5 transition-all active:scale-[0.97] shadow-sm hover:shadow-md"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current shrink-0">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <div className="text-left min-w-0">
                  <div className="text-[11px] font-medium opacity-80 leading-tight">WhatsApp</div>
                  <div className="font-bold text-xs">अभी चैट करें</div>
                </div>
              </a>

              {/* SMS Button */}
              <a
                href={getContactLink('sms', worker.user.phone!)}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-3.5 transition-all active:scale-[0.97] shadow-sm hover:shadow-md"
              >
                <MessageCircle className="h-5 w-5 shrink-0" />
                <div className="text-left min-w-0">
                  <div className="text-[11px] font-medium opacity-80 leading-tight">संदेश</div>
                  <div className="font-bold text-xs">संदेश भेजें</div>
                </div>
              </a>
            </div>
          ) : (
            /* Login Required Card */
            <div className="relative rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border border-amber-200/60 dark:border-amber-800/40 p-6 text-center overflow-hidden">
              {/* Decorative blob */}
              <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-amber-200/30 dark:bg-amber-700/20 blur-2xl" />

              <div className="relative z-10 flex flex-col items-center gap-3">
                <div className="h-14 w-14 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                  <Lock className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  संपर्क विवरण देखने के लिए लॉगिन करें
                </h3>
                <p className="text-sm text-muted-foreground max-w-[280px]">
                  फ़ोन नंबर देखने और इस मजदूर से सीधे संपर्क करने के लिए साइन इन करें।
                </p>
                <Button
                  onClick={onLoginRequired}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 mt-1"
                >
                  <Shield className="h-4 w-4" />
                  लॉगिन / रजिस्टर
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          CONTACT INFO (Authenticated + has phone)
          ═══════════════════════════════════════════════════════════════════ */}
      {isAuthenticated && hasPhone && (
        <div className="max-w-3xl mx-auto px-4 mt-4">
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.18 }}>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                    <Phone className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      फ़ोन नंबर
                    </div>
                    <div className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                      +91 {worker.user.phone}
                    </div>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="bg-white dark:bg-card border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 gap-1 shrink-0"
                >
                  <Shield className="h-3 w-3" />
                  सत्यापित
                </Badge>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          DETAILS SECTION — Bio, Skills, Experience, Address
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-3xl mx-auto px-4 mt-4 pb-8 space-y-4">
        {/* Bio Section */}
        {worker.bio && isAuthenticated && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.2 }}>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2.5">
                <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                परिचय
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {worker.bio}
              </p>
            </div>
          </motion.div>
        )}

        {/* Experience Section */}
        {worker.experience && isAuthenticated && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.22 }}>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2.5">
                <Star className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                अनुभव
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {worker.experience}
              </p>
            </div>
          </motion.div>
        )}

        {/* Skills Section */}
        {worker.skills.length > 0 && isAuthenticated && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.24 }}>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                कौशल
              </h3>
              <div className="space-y-3">
                {Object.entries(skillsGrouped).map(([category, skills]) => (
                  <div key={category}>
                    <div className="text-[11px] font-medium text-emerald-600/70 dark:text-emerald-400/70 uppercase tracking-wider mb-1.5">
                      {categoryLabels[category] || category}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((ws) => (
                        <Badge
                          key={ws.skill.id}
                          className="bg-emerald-100/80 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-700/50 text-xs"
                          variant="outline"
                        >
                          {ws.skill.nameHindi}
                          <span className="text-emerald-400 dark:text-emerald-500 ml-0.5">
                            ({ws.skill.nameEnglish})
                          </span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Full Address Section */}
        {isAuthenticated && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.26 }}>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2.5">
                <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                पूरा पता
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {getFullAddress(worker)}
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          AVATAR CLICK → FULL IMAGE DIALOG
          ═══════════════════════════════════════════════════════════════════ */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-lg p-2 overflow-hidden bg-black/90 backdrop-blur-md border-white/10">
          <DialogTitle className="sr-only">
            {worker.user.firstName} {worker.user.lastName} — प्रोफ़ाइल फ़ोटो
          </DialogTitle>
          <DialogDescription className="sr-only">
            प्रोफ़ाइल फ़ोटो बड़े आकार में
          </DialogDescription>
          {worker.user.profilePhoto && (
            <img
              src={worker.user.profilePhoto}
              alt={`${worker.user.firstName} ${worker.user.lastName}`}
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
