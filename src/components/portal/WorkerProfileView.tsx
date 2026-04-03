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
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'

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
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function WorkerProfileView({
  workerId,
  onBack,
  onLoginRequired,
}: WorkerProfileViewProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)

  const [worker, setWorker] = useState<WorkerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
        {/* Back button skeleton */}
        <div className="max-w-3xl mx-auto px-4 pt-4">
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>

        {/* Profile header skeleton */}
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <Skeleton className="h-28 w-28 rounded-full shrink-0" />
                <div className="flex-1 text-center sm:text-left space-y-3 w-full">
                  <Skeleton className="h-7 w-48 mx-auto sm:mx-0" />
                  <Skeleton className="h-4 w-64 mx-auto sm:mx-0" />
                  <div className="flex gap-2 justify-center sm:justify-start">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact skeleton */}
          <Card className="mt-4">
            <CardContent className="p-6">
              <Skeleton className="h-6 w-40 mb-4" />
              <div className="flex gap-3">
                <Skeleton className="h-12 flex-1 rounded-lg" />
                <Skeleton className="h-12 flex-1 rounded-lg" />
                <Skeleton className="h-12 flex-1 rounded-lg" />
              </div>
            </CardContent>
          </Card>

          {/* Details skeleton */}
          <Card className="mt-4">
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-5 w-32" />
              <div className="flex gap-2 flex-wrap">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </CardContent>
          </Card>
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

  // ─── Main Render ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="max-w-3xl mx-auto px-4 pt-4">
        <Button
          variant="ghost"
          className="gap-1 text-muted-foreground hover:text-foreground rounded-lg"
          onClick={onBack}
        >
          <ChevronLeft className="h-4 w-4" />
          मजदूरों पर वापस जाएं
        </Button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {/* Profile Header */}
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <Card className="overflow-hidden">
            {/* Green accent bar */}
            <div className="h-2 bg-gradient-to-r from-emerald-500 to-green-600" />
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Avatar */}
                <Avatar className="h-[120px] w-[120px] border-4 border-emerald-100 dark:border-emerald-700 shrink-0 shadow-md">
                  {worker.user.profilePhoto ? (
                    <AvatarImage
                      src={worker.user.profilePhoto}
                      alt={`${worker.user.firstName} ${worker.user.lastName}`}
                      className="object-cover"
                    />
                  ) : null}
                  <AvatarFallback className="bg-emerald-50 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 font-bold text-3xl">
                    {getInitials(worker.user.firstName, worker.user.lastName)}
                  </AvatarFallback>
                </Avatar>

                {/* Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                    {worker.user.firstName} {worker.user.lastName}
                  </h1>

                  {/* Location */}
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 mt-1.5 text-muted-foreground text-sm">
                    <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="truncate">{getFullAddress(worker)}</span>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 flex-wrap">
                    {/* Gender */}
                    <Badge variant="outline" className="gap-1 px-2.5 py-0.5">
                      <User className="h-3.5 w-3.5" />
                      {worker.user.gender === 'male'
                        ? 'पुरुष'
                        : worker.user.gender === 'female'
                          ? 'महिला'
                          : 'अन्य'}
                    </Badge>

                    {/* Age */}
                    {worker.user.age && (
                      <Badge variant="outline" className="gap-1 px-2.5 py-0.5">
                        <Clock className="h-3.5 w-3.5" />
                        {worker.user.age} वर्ष
                      </Badge>
                    )}

                    {/* Availability */}
                    <Badge
                      className={`gap-1 px-2.5 py-0.5 ${
                        worker.isAvailable
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700'
                          : 'bg-red-100 text-red-800 border-red-200'
                      }`}
                      variant="outline"
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          worker.isAvailable ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                      />
                      {worker.isAvailable ? 'खाली है ✓' : 'काम पर है ⏳'}
                    </Badge>
                  </div>

                  {/* Rates - Prominent */}
                  <div className="mt-4 flex items-center justify-center sm:justify-start gap-3">
                    {worker.hourlyRate > 0 && (
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg px-3 py-1.5">
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wide">
                          घंटेवार दर
                        </div>
                        <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                          ₹{worker.hourlyRate}
                          <span className="text-xs font-normal text-emerald-500">/घंटा</span>
                        </div>
                      </div>
                    )}
                    {worker.dailyRate > 0 && (
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg px-3 py-1.5">
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wide">
                          दैनिक दर
                        </div>
                        <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                          ₹{worker.dailyRate}
                          <span className="text-xs font-normal text-emerald-500">/दिन</span>
                        </div>
                      </div>
                    )}
                    {worker.hourlyRate === 0 && worker.dailyRate === 0 && (
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg px-3 py-1.5">
                        <div className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                          बातचीत संभव दर
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Contact Section */}
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Phone className="h-5 w-5 text-emerald-600" />
                संपर्क जानकारी
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              {isAuthenticated && hasPhone ? (
                <div className="space-y-4">
                  {/* Phone Number Display */}
                  <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                        <Phone className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">फ़ोन नंबर</div>
                        <div className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                          +91 {worker.user.phone}
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-white dark:bg-card border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 gap-1">
                      <Shield className="h-3 w-3" />
                      सत्यापित
                    </Badge>
                  </div>

                  {/* Contact Action Buttons */}
                  <div className="grid grid-cols-3 gap-3">
                    <a
                      href={getContactLink('tel', worker.user.phone!)}
                      className="flex flex-col items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white rounded-xl p-4 transition-all active:scale-95 min-h-[80px] justify-center"
                    >
                      <Phone className="h-6 w-6" />
                      <span className="text-xs font-semibold">अभी कॉल करें</span>
                    </a>
                    <a
                      href={getContactLink('sms', worker.user.phone!)}
                      className="flex flex-col items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-4 transition-all active:scale-95 min-h-[80px] justify-center"
                    >
                      <MessageCircle className="h-6 w-6" />
                      <span className="text-xs font-semibold">संदेश</span>
                    </a>
                    <a
                      href={getContactLink('whatsapp', worker.user.phone!)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl p-4 transition-all active:scale-95 min-h-[80px] justify-center"
                    >
                      <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      <span className="text-xs font-semibold">WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                /* Not logged in or no phone - show blurred overlay */
                <div className="relative rounded-xl bg-gray-50 dark:bg-muted/50 p-6 text-center overflow-hidden">
                  {/* Blurred content hint */}
                  <div className="absolute inset-0 flex items-center justify-center backdrop-blur-[3px] bg-white/60 dark:bg-background/60 z-10">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-14 w-14 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                        <Lock className="h-7 w-7 text-emerald-600" />
                      </div>
                      <h3 className="text-base font-semibold text-foreground">
                        संपर्क विवरण देखने के लिए लॉगिन करें
                      </h3>
                      <p className="text-sm text-muted-foreground max-w-[240px]">
                        फ़ोन नंबर देखने और इस मजदूर से सीधे संपर्क करने के लिए साइन इन करें।
                      </p>
                      <Button
                        onClick={onLoginRequired}
                        className="bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2 mt-1"
                      >
                        <Shield className="h-4 w-4" />
                        लॉगिन / रजिस्टर
                      </Button>
                    </div>
                  </div>

                  {/* Hidden placeholder content to create height */}
                  <div className="opacity-0 pointer-events-none">
                    <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-4 flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 rounded-full bg-emerald-100" />
                      <div className="h-6 w-32 bg-gray-200 dark:bg-muted rounded" />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="h-[80px] bg-gray-200 dark:bg-muted rounded-xl" />
                      <div className="h-[80px] bg-gray-200 dark:bg-muted rounded-xl" />
                      <div className="h-[80px] bg-gray-200 dark:bg-muted rounded-xl" />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Large Action Buttons (when logged in with phone) */}
        {isAuthenticated && hasPhone && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.15 }}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <a
                href={getContactLink('tel', worker.user.phone!)}
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-xl p-4 transition-all active:scale-[0.98] shadow-sm hover:shadow-md"
              >
                <Phone className="h-5 w-5" />
                <div className="text-left">
                  <div className="text-xs font-medium opacity-80">अभी कॉल करें</div>
                  <div className="font-bold text-sm">+91 {worker.user.phone}</div>
                </div>
              </a>
              <a
                href={getContactLink('whatsapp', worker.user.phone!)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl p-4 transition-all active:scale-[0.98] shadow-sm hover:shadow-md"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current shrink-0">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <div className="text-left">
                  <div className="text-xs font-medium opacity-80">WhatsApp</div>
                  <div className="font-bold text-sm">अभी चैट करें</div>
                </div>
              </a>
              <a
                href={getContactLink('sms', worker.user.phone!)}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-4 transition-all active:scale-[0.98] shadow-sm hover:shadow-md"
              >
                <MessageCircle className="h-5 w-5 shrink-0" />
                <div className="text-left">
                  <div className="text-xs font-medium opacity-80">SMS / संदेश</div>
                  <div className="font-bold text-sm">संदेश भेजें</div>
                </div>
              </a>
            </div>
          </motion.div>
        )}

        {/* Profile Details */}
        <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="p-4 space-y-5">
              {/* Bio */}
              {worker.bio && (
                <div>
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-emerald-600" />
                    परिचय
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed bg-gray-50 dark:bg-muted/50 rounded-lg p-3">
                    {worker.bio}
                  </p>
                </div>
              )}

              {worker.bio && (
                <Separator />
              )}

              {/* Experience */}
              {worker.experience && (
                <div>
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                    <Star className="h-4 w-4 text-emerald-600" />
                    अनुभव
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {worker.experience}
                  </p>
                </div>
              )}

              {worker.experience && (
                <Separator />
              )}

              {/* Skills */}
              {worker.skills.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                    <Star className="h-4 w-4 text-emerald-600" />
                    कौशल
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(skillsGrouped).map(([category, skills]) => (
                      <div key={category}>
                        <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5">
                          {categoryLabels[category] || category}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {skills.map((ws) => (
                            <Badge
                              key={ws.skill.id}
                              className="bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700 text-xs"
                              variant="outline"
                            >
                              {ws.skill.nameHindi}
                              <span className="text-emerald-400 ml-0.5">
                                ({ws.skill.nameEnglish})
                              </span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {worker.skills.length > 0 && (
                <Separator />
              )}

              {/* Full Address */}
              <div>
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  पता
                </h3>
                <div className="bg-gray-50 dark:bg-muted/50 rounded-lg p-3">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {getFullAddress(worker)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
