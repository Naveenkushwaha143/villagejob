'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  MapPin,
  Phone,
  Mail,
  Sprout,
  Calendar,
  Send,
  User,
  ChevronLeft,
  Loader2,
  Eye,
  Landmark,
  Lock,
  ShieldCheck,
  Clock,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { useAuthStore } from '@/store/auth-store'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

// ─── Types ────────────────────────────────────────────────────────────────────

interface FarmerUser {
  id: string
  email: string
  firstName: string
  lastName: string
  gender: string
  age: number | null
  phone: string
  role: string
  profilePhoto: string | null
  isActive: boolean
  createdAt: string
}

interface FarmerDetail {
  id: string
  userId: string
  farmName: string | null
  farmType: string | null
  state: string
  district: string
  block: string | null
  village: string | null
  wardNo: string | null
  pincode: string | null
  createdAt: string
  user: FarmerUser
}

interface FarmerProfileViewProps {
  farmerId: string
  onBack: () => void
  onLoginRequired: () => void
}

interface WorkRequestForm {
  title: string
  description: string
  workType: string
  proposedWage: string
  location: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const workTypeOptions = [
  { value: 'farming', label: 'खेती / Farming' },
  { value: 'construction', label: 'निर्माण / Construction' },
  { value: 'labor', label: 'मजदूरी / Labor' },
  { value: 'daily_needs', label: 'रोज़ की ज़रूरत / Daily Needs' },
  { value: 'driving', label: 'चालक / Driving' },
  { value: 'other', label: 'अन्य / Other' },
]

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function FarmerProfileView({
  farmerId,
  onBack,
  onLoginRequired,
}: FarmerProfileViewProps) {
  const isMobile = useIsMobile()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)

  const [farmer, setFarmer] = useState<FarmerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Image dialog state
  const [imageDialogOpen, setImageDialogOpen] = useState(false)

  // Work request dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Form state
  const [form, setForm] = useState<WorkRequestForm>({
    title: '',
    description: '',
    workType: '',
    proposedWage: '',
    location: '',
  })

  // ─── Fetch Farmer ────────────────────────────────────────────────────────

  useEffect(() => {
    async function fetchFarmer() {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch(`/api/farmers/${farmerId}`)
        const json = await res.json()
        if (json.success) {
          setFarmer(json.data)
        } else {
          setError(json.message || 'किसान नहीं मिला')
        }
      } catch {
        setError('किसान प्रोफ़ाइल लोड करने में विफल। कृपया पुनः प्रयास करें।')
      } finally {
        setLoading(false)
      }
    }
    fetchFarmer()
  }, [farmerId])

  // ─── Helpers ─────────────────────────────────────────────────────────────

  function getInitials(firstName: string, lastName: string) {
    return `${(firstName?.[0] || '').toUpperCase()}${(lastName?.[0] || '').toUpperCase()}`
  }

  function getFullAddress(f: FarmerDetail) {
    const parts = [
      f.village,
      f.wardNo ? `Ward ${f.wardNo}` : null,
      f.block,
      f.district,
      f.state,
      f.pincode,
    ].filter(Boolean)
    return parts.join(', ')
  }

  function getGenderLabel(g: string) {
    if (g === 'male') return 'पुरुष'
    if (g === 'female') return 'महिला'
    return 'अन्य'
  }

  function getFarmTypeLabel(ft: string | null) {
    if (!ft) return null
    const labels: Record<string, string> = {
      crop: 'फसल / Crop Farming',
      dairy: 'डेयरी / Dairy',
      poultry: 'पोल्ट्री / Poultry',
      horticulture: 'बागवानी / Horticulture',
      floriculture: 'फ्लोरिकल्चर / Floriculture',
      fishery: 'मत्स्य पालन / Fishery',
      mixed: 'मिश्रित / Mixed Farming',
      organic: 'जैविक / Organic Farming',
    }
    return labels[ft] || ft
  }

  function formatDate(dateStr: string) {
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString('hi-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  // ─── Work Request Handlers ───────────────────────────────────────────────

  function handleOpenDialog() {
    if (!isAuthenticated) {
      onLoginRequired()
      return
    }
    setDialogOpen(true)
  }

  function handleCloseDialog() {
    setDialogOpen(false)
    if (!submitting) {
      setForm({
        title: '',
        description: '',
        workType: '',
        proposedWage: '',
        location: '',
      })
    }
  }

  async function handleSubmitRequest() {
    if (!form.title.trim()) {
      toast.error('कृपया काम का शीर्षक दर्ज करें।')
      return
    }

    try {
      setSubmitting(true)

      if (!user?.id) {
        toast.error('आप लॉगिन नहीं हैं। कृपया लॉगिन करें।')
        return
      }

      const res = await fetch('/api/work-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          farmerId,
          title: form.title.trim(),
          description: form.description.trim() || undefined,
          workType: form.workType || undefined,
          proposedWage: form.proposedWage || undefined,
          location: form.location.trim() || undefined,
          senderName: `${user.firstName} ${user.lastName}`,
          senderPhone: user.phone,
        }),
      })

      const json = await res.json()

      if (json.success) {
        toast.success('काम की मांग सफलतापूर्वक भेजी गई!')
        setDialogOpen(false)
        setForm({
          title: '',
          description: '',
          workType: '',
          proposedWage: '',
          location: '',
        })
      } else {
        toast.error(json.message || 'काम की मांग भेजने में विफल। कृपया पुनः प्रयास करें।')
      }
    } catch {
      toast.error('नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।')
    } finally {
      setSubmitting(false)
    }
  }

  // ─── Loading State ───────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero skeleton */}
        <div className="h-40 sm:h-48 bg-gradient-to-br from-amber-200 to-orange-300 dark:from-amber-950 dark:to-orange-950" />

        {/* Back button + avatar skeleton */}
        <div className="max-w-2xl mx-auto px-4 -mt-16 sm:-mt-18">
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
        <div className="max-w-2xl mx-auto px-4 mt-6">
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>

        {/* Details skeleton */}
        <div className="max-w-2xl mx-auto px-4 mt-4 pb-8">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl mt-4" />
        </div>
      </div>
    )
  }

  // ─── Error State ─────────────────────────────────────────────────────────

  if (error || !farmer) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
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
              <div className="h-16 w-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-4">
                <Eye className="h-8 w-8 text-red-400" />
              </div>
              <h2 className="text-lg font-semibold mb-2">
                {error || 'किसान नहीं मिला'}
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                जिस किसान की प्रोफ़ाइल आप ढूंढ रहे हैं, वह उपलब्ध नहीं है या हटा दी गई है।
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

  const hasPhoto = !!farmer.user.profilePhoto

  // ─── Main Render ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* ═══════════════════════════════════════════════════════════════════
          HERO SECTION — Amber/Orange Gradient with Decorative Shapes
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 dark:from-amber-900 dark:via-orange-950 dark:to-amber-900 h-40 sm:h-48">
        {/* Decorative translucent shapes */}
        <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
        <div className="absolute top-4 right-10 h-32 w-32 rounded-full bg-orange-400/10 blur-2xl" />
        <div className="absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-amber-300/10 blur-xl" />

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
            <span className="hidden sm:inline">किसानों पर वापस जाएं</span>
            <span className="sm:hidden">वापस</span>
          </Button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          PROFILE HEADER — Overlapping Avatar + Name + Badges
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-2xl mx-auto px-4">
        <div className="-mt-16 sm:-mt-18 relative z-10">
          <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            <div className="flex flex-col items-center gap-3">
              {/* Clickable Avatar */}
              <div
                className={`relative group ${hasPhoto ? 'cursor-pointer' : ''}`}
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
                  {farmer.user.profilePhoto ? (
                    <img
                      src={farmer.user.profilePhoto}
                      alt={`${farmer.user.firstName} ${farmer.user.lastName}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-800 dark:to-orange-800">
                      <span className="text-4xl sm:text-5xl font-bold text-amber-700 dark:text-amber-200">
                        {getInitials(farmer.user.firstName, farmer.user.lastName)}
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
                {farmer.user.firstName} {farmer.user.lastName}
              </h1>

              {/* Location — show basic (state/district) always */}
              <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span className="truncate max-w-xs text-center">
                  {isAuthenticated
                    ? getFullAddress(farmer)
                    : `${farmer.state}, ${farmer.district}`}
                </span>
              </div>

              {/* Badges Row */}
              <div className="flex items-center gap-2 flex-wrap justify-center mt-1">
                {/* किसान role badge — always visible */}
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm">
                  <Sprout className="h-3.5 w-3.5" />
                  किसान
                </span>

                {/* Gender — only when logged in */}
                {isAuthenticated && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-sm border border-white/20 text-foreground">
                    <User className="h-3.5 w-3.5" />
                    {getGenderLabel(farmer.user.gender)}
                  </span>
                )}

                {/* Age — only when logged in */}
                {isAuthenticated && farmer.user.age && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-sm border border-white/20 text-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {farmer.user.age} वर्ष
                  </span>
                )}

                {/* Farm type — only when logged in */}
                {isAuthenticated && farmer.farmType && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/25 text-amber-700 dark:text-amber-300 backdrop-blur-sm">
                    <Sprout className="h-3.5 w-3.5" />
                    {getFarmTypeLabel(farmer.farmType)}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          STATS ROW — Amber-themed Glassmorphic Card
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-2xl mx-auto px-4 mt-6">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.1 }}>
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border border-amber-100 dark:border-amber-900/50 rounded-2xl p-5">
            <div className="flex items-center justify-around divide-x divide-amber-200/50 dark:divide-amber-800/50">
              {/* Farm Type */}
              <div className="flex flex-col items-center px-4 flex-1">
                <span className="text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-300">
                  {farmer.farmType ? (
                    <span className="text-sm sm:text-base">{getFarmTypeLabel(farmer.farmType)}</span>
                  ) : (
                    '—'
                  )}
                </span>
                <span className="text-xs font-medium text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                  खेत का प्रकार
                </span>
              </div>

              {/* Farm Name */}
              <div className="flex flex-col items-center px-4 flex-1">
                <span className="text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-300">
                  {farmer.farmName ? (
                    <span className="text-sm sm:text-base">{farmer.farmName}</span>
                  ) : (
                    '—'
                  )}
                </span>
                <span className="text-xs font-medium text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                  खेत का नाम
                </span>
              </div>

              {/* Member Since */}
              <div className="flex flex-col items-center px-4 flex-1">
                <span className="text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-300">
                  <span className="text-sm sm:text-base">
                    {new Date(farmer.user.createdAt).toLocaleDateString('hi-IN', { year: 'numeric' })}
                  </span>
                </span>
                <span className="text-xs font-medium text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                  सदस्य
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          CONTENT SECTIONS
          ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-2xl mx-auto px-4 mt-4 pb-8 space-y-4">
        {/* ═══ NOT LOGGED IN: Show login prompt ═══ */}
        {!isAuthenticated && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.15 }}>
            <div className="relative rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border border-amber-200/60 dark:border-amber-800/40 p-6 text-center overflow-hidden">
              {/* Decorative blob */}
              <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-amber-200/30 dark:bg-amber-700/20 blur-2xl" />

              <div className="relative z-10 flex flex-col items-center gap-3">
                <div className="relative mx-auto w-fit">
                  <div className="h-20 w-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <Lock className="h-9 w-9 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center border-2 border-background">
                    <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-foreground">
                  पूरी जानकारी देखने के लिए लॉगिन करें
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                  किसान की संपर्क जानकारी, खेत का विवरण, पूरा पता और काम की मांग भेजने के लिए लॉगिन ज़रूरी है।
                </p>

                {/* What you'll see after login */}
                <div className="bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-xl p-4 max-w-sm w-full border border-amber-100 dark:border-amber-800/30">
                  <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-3">लॉगिन के बाद ये दिखेगा:</h4>
                  <ul className="text-sm text-foreground space-y-2 text-left">
                    <li className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>फ़ोन नंबर और ईमेल</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Sprout className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>खेत का नाम और प्रकार</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>पूरा पता (गाँव, ब्लॉक, वार्ड, पिन कोड)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Send className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>काम की मांग भेजने का विकल्प</span>
                    </li>
                  </ul>
                </div>

                <Button
                  size="lg"
                  className="bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 text-white gap-2 px-8 shadow-lg shadow-amber-500/25 mt-1"
                  onClick={onLoginRequired}
                >
                  <ShieldCheck className="h-4 w-4" />
                  लॉगिन करें
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ═══ LOGGED IN: Show all details ═══ */}
        {isAuthenticated && (
          <>
            {/* Farm Details Card — Glassmorphic */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.15 }}>
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border border-amber-100 dark:border-amber-900/50 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                  <Sprout className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  खेत का विवरण
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Farm Name */}
                  {farmer.farmName && (
                    <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Sprout className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium uppercase tracking-wide">
                          खेत का नाम
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {farmer.farmName}
                      </div>
                    </div>
                  )}

                  {/* Farm Type */}
                  {farmer.farmType && (
                    <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Landmark className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium uppercase tracking-wide">
                          खेत का प्रकार
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {getFarmTypeLabel(farmer.farmType)}
                      </div>
                    </div>
                  )}

                  {/* State */}
                  <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                    <div className="flex items-center gap-2 mb-1">
                      <Landmark className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                        राज्य
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {farmer.state}
                    </div>
                  </div>

                  {/* District */}
                  <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                        ज़िला
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {farmer.district}
                    </div>
                  </div>

                  {/* Block */}
                  {farmer.block && (
                    <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Landmark className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                          ब्लॉक
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {farmer.block}
                      </div>
                    </div>
                  )}

                  {/* Village */}
                  {farmer.village && (
                    <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                          गाँव
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {farmer.village}
                      </div>
                    </div>
                  )}

                  {/* Ward No */}
                  {farmer.wardNo && (
                    <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Landmark className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                          वार्ड नंबर
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {farmer.wardNo}
                      </div>
                    </div>
                  )}

                  {/* Pincode */}
                  {farmer.pincode && (
                    <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                          पिन कोड
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {farmer.pincode}
                      </div>
                    </div>
                  )}
                </div>

                {/* Full Address */}
                <Separator className="my-4 opacity-30" />
                <div>
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    पूरा पता
                  </h4>
                  <div className="bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-lg p-3 border border-amber-100/60 dark:border-amber-800/30">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {getFullAddress(farmer)}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Contact Info Card — Glassmorphic */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.2 }}>
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border border-amber-100 dark:border-amber-900/50 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                  <Phone className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  संपर्क जानकारी
                </h3>
                <div className="space-y-3">
                  {/* Phone */}
                  <div className="flex items-center gap-3 bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                    <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center shrink-0">
                      <Phone className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground font-medium">फ़ोन नंबर</div>
                      <div className="text-sm font-semibold text-foreground">
                        +91 {farmer.user.phone}
                      </div>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-3 bg-white/60 dark:bg-black/20 backdrop-blur-sm rounded-xl p-3.5 border border-amber-100/60 dark:border-amber-800/30">
                    <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center shrink-0">
                      <Mail className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground font-medium">ईमेल</div>
                      <div className="text-sm font-semibold text-foreground truncate">
                        {farmer.user.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Action Section — Send Work Request — Glassmorphic */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.25 }}>
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border border-amber-100 dark:border-amber-900/50 rounded-2xl p-6 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-14 w-14 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                    <Send className="h-7 w-7 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    इस किसान को काम की मांग भेजें
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    किसान को अपनी काम की ज़रूरत भेजें। किसान आपसे संपर्क कर सकते हैं।
                  </p>
                  <Button
                    size="lg"
                    className="bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 text-white gap-2 px-8 shadow-lg shadow-amber-500/25"
                    onClick={handleOpenDialog}
                  >
                    <Send className="h-4 w-4" />
                    काम की मांग भेजें
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* Member Since Footer */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.3 }}>
              <div className="text-center text-xs text-muted-foreground py-2">
                <Calendar className="h-3.5 w-3.5 inline-block mr-1" />
                इस किसान ने {formatDate(farmer.createdAt)} को पंजीकरण किया
              </div>
            </motion.div>
          </>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          AVATAR CLICK → FULL IMAGE DIALOG
          ═══════════════════════════════════════════════════════════════════ */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-lg p-2 overflow-hidden bg-black/90 backdrop-blur-md border-white/10">
          <DialogTitle className="sr-only">
            {farmer.user.firstName} {farmer.user.lastName} — प्रोफ़ाइल फ़ोटो
          </DialogTitle>
          <DialogDescription className="sr-only">
            प्रोफ़ाइल फ़ोटो बड़े आकार में
          </DialogDescription>
          {farmer.user.profilePhoto && (
            <img
              src={farmer.user.profilePhoto}
              alt={`${farmer.user.firstName} ${farmer.user.lastName}`}
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* ═══════════════════════════════════════════════════════════════════
          WORK REQUEST DIALOG
          ═══════════════════════════════════════════════════════════════════ */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={cn(
          "max-w-lg",
          isMobile && "max-w-[calc(100%-1rem)] mx-auto"
        )}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Send className="h-5 w-5 text-amber-600" />
              काम की मांग भेजें
            </DialogTitle>
            <DialogDescription>
              <span className="flex items-center gap-1.5">
                <Sprout className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-medium text-foreground">
                  {farmer.user.firstName} {farmer.user.lastName}
                </span>
                <span className="text-muted-foreground">— {farmer.farmName || farmer.state}</span>
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Title (Required) */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="wr-title" className="text-sm font-medium">
                काम का शीर्षक <span className="text-red-500">*</span>
              </Label>
              <Input
                id="wr-title"
                type="text"
                placeholder="जैसे: धान की कटाई का काम, खेत में सिंचाई..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                disabled={submitting}
                className="bg-background"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="wr-description" className="text-sm font-medium">
                विवरण
              </Label>
              <Textarea
                id="wr-description"
                placeholder="काम के बारे में विस्तार से बताएं..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                disabled={submitting}
                rows={3}
                className="bg-background resize-none"
              />
            </div>

            {/* Work Type */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-medium">काम का प्रकार</Label>
              <Select
                value={form.workType}
                onValueChange={(v) => setForm({ ...form, workType: v })}
                disabled={submitting}
              >
                <SelectTrigger className="bg-background w-full">
                  <SelectValue placeholder="काम का प्रकार चुनें" />
                </SelectTrigger>
                <SelectContent>
                  {workTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Proposed Wage & Location (side by side on desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Proposed Wage */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="wr-wage" className="text-sm font-medium">
                  प्रस्तावित मज़दूरी (₹)
                </Label>
                <Input
                  id="wr-wage"
                  type="number"
                  placeholder="जैसे: 500"
                  value={form.proposedWage}
                  onChange={(e) => setForm({ ...form, proposedWage: e.target.value })}
                  disabled={submitting}
                  className="bg-background"
                />
              </div>

              {/* Location */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="wr-location" className="text-sm font-medium">
                  स्थान
                </Label>
                <Input
                  id="wr-location"
                  type="text"
                  placeholder="जैसे: गाँव का नाम..."
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  disabled={submitting}
                  className="bg-background"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={handleCloseDialog}
              disabled={submitting}
              className="flex-1 sm:flex-none"
            >
              रद्द करें
            </Button>
            <Button
              onClick={handleSubmitRequest}
              disabled={submitting || !form.title.trim()}
              className="flex-1 sm:flex-none bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 text-white gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  भेज रहे हैं...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  भेजें
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
