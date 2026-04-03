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
  ArrowLeft,
  Loader2,
  Eye,
  Landmark,
  Lock,
  ShieldCheck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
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

  // Dialog state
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
        {/* Back button skeleton */}
        <div className="max-w-2xl mx-auto px-4 pt-4">
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>

        {/* Profile header skeleton */}
        <div className="max-w-2xl mx-auto px-4 py-6">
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
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Farm details skeleton */}
          <Card className="mt-4">
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-6 w-40 mb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </div>
            </CardContent>
          </Card>

          {/* Action button skeleton */}
          <Card className="mt-4">
            <CardContent className="p-6">
              <Skeleton className="h-12 w-full rounded-xl" />
            </CardContent>
          </Card>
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
            <ArrowLeft className="h-4 w-4" />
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
                <ArrowLeft className="h-4 w-4" />
                वापस जाएं
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ─── Main Render ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="max-w-2xl mx-auto px-4 pt-4">
        <Button
          variant="ghost"
          className="gap-1 text-muted-foreground hover:text-foreground rounded-lg"
          onClick={onBack}
        >
          <ArrowLeft className="h-4 w-4" />
          वापस जाएं
        </Button>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4 pb-8">
        {/* Profile Header Card */}
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <Card className="overflow-hidden">
            {/* Green accent bar */}
            <div className="h-2 bg-gradient-to-r from-emerald-500 to-green-600" />
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Avatar */}
                <Avatar className="h-[120px] w-[120px] border-4 border-emerald-100 dark:border-emerald-700 shrink-0 shadow-md">
                  {farmer.user.profilePhoto ? (
                    <AvatarImage
                      src={farmer.user.profilePhoto}
                      alt={`${farmer.user.firstName} ${farmer.user.lastName}`}
                      className="object-cover"
                    />
                  ) : null}
                  <AvatarFallback className="bg-emerald-50 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 font-bold text-3xl">
                    {getInitials(farmer.user.firstName, farmer.user.lastName)}
                  </AvatarFallback>
                </Avatar>

                {/* Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                    {farmer.user.firstName} {farmer.user.lastName}
                  </h1>

                  {/* Location - show basic (state/district) always */}
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 mt-1.5 text-muted-foreground text-sm">
                    <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="truncate">
                      {isAuthenticated
                        ? getFullAddress(farmer)
                        : `${farmer.state}, ${farmer.district}`
                      }
                    </span>
                  </div>

                  {/* Badges - show farmer role always, others only when logged in */}
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 flex-wrap">
                    {/* Farmer Role Badge - always visible */}
                    <Badge className="gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700" variant="outline">
                      <Sprout className="h-3.5 w-3.5" />
                      किसान
                    </Badge>

                    {/* Gender - only when logged in */}
                    {isAuthenticated && (
                      <Badge variant="outline" className="gap-1 px-2.5 py-0.5">
                        <User className="h-3.5 w-3.5" />
                        {getGenderLabel(farmer.user.gender)}
                      </Badge>
                    )}

                    {/* Age - only when logged in */}
                    {isAuthenticated && farmer.user.age && (
                      <Badge variant="outline" className="gap-1 px-2.5 py-0.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {farmer.user.age} वर्ष
                      </Badge>
                    )}

                    {/* Farm type - only when logged in */}
                    {isAuthenticated && farmer.farmType && (
                      <Badge variant="outline" className="gap-1 px-2.5 py-0.5">
                        <Sprout className="h-3.5 w-3.5" />
                        {getFarmTypeLabel(farmer.farmType)}
                      </Badge>
                    )}
                  </div>

                  {/* Member Since - only when logged in */}
                  {isAuthenticated && (
                    <div className="mt-3 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>सदस्य: {formatDate(farmer.user.createdAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* ═══ NOT LOGGED IN: Show login prompt instead of full details ═══ */}
        {!isAuthenticated && (
          <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.1 }}>
            {/* Login Required Card */}
            <Card className="border-amber-200 dark:border-amber-800/50 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-amber-400 to-orange-500" />
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  {/* Lock Icon */}
                  <div className="relative mx-auto w-fit">
                    <div className="h-20 w-20 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                      <Lock className="h-9 w-9 text-amber-500" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center border-2 border-background">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      पूरी जानकारी देखने के लिए लॉगिन करें
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto leading-relaxed">
                      किसान की संपर्क जानकारी, खेत का विवरण, पूरा पता और काम की मांग भेजने के लिए लॉगिन ज़रूरी है।
                    </p>
                  </div>

                  {/* What you'll see after login */}
                  <div className="bg-muted/50 rounded-xl p-4 max-w-sm mx-auto">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">लॉगिन के बाद ये दिखेगा:</h4>
                    <ul className="text-sm text-foreground space-y-2 text-left">
                      <li className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>फ़ोन नंबर और ईमेल</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Sprout className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>खेत का नाम और प्रकार</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>पूरा पता (गाँव, ब्लॉक, वार्ड, पिन कोड)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Send className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>काम की मांग भेजने का विकल्प</span>
                      </li>
                    </ul>
                  </div>

                  <Button
                    size="lg"
                    className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white gap-2 px-8 shadow-lg shadow-emerald-500/25"
                    onClick={onLoginRequired}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    लॉगिन करें
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ═══ LOGGED IN: Show all details ═══ */}
        {isAuthenticated && (
          <>
            {/* Farm Details Card */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.1 }}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sprout className="h-5 w-5 text-emerald-600" />
                    खेत का विवरण
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Farm Name */}
                    {farmer.farmName && (
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-3.5">
                        <div className="flex items-center gap-2 mb-1">
                          <Sprout className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wide">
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
                      <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-3.5">
                        <div className="flex items-center gap-2 mb-1">
                          <Landmark className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wide">
                            खेत का प्रकार
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-foreground">
                          {getFarmTypeLabel(farmer.farmType)}
                        </div>
                      </div>
                    )}

                    {/* State */}
                    <div className="bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                      <div className="flex items-center gap-2 mb-1">
                        <Landmark className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                          राज्य
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {farmer.state}
                      </div>
                    </div>

                    {/* District */}
                    <div className="bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
                      <div className="bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-2 mb-1">
                          <Landmark className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
                      <div className="bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
                      <div className="bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-2 mb-1">
                          <Landmark className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
                      <div className="bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
                  <Separator className="my-4" />
                  <div>
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      पूरा पता
                    </h3>
                    <div className="bg-gray-50 dark:bg-muted/50 rounded-lg p-3">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {getFullAddress(farmer)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Contact Info Card */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.15 }}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Phone className="h-5 w-5 text-emerald-600" />
                    संपर्क जानकारी
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-3">
                  {/* Phone */}
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                    <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                      <Phone className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground font-medium">फ़ोन नंबर</div>
                      <div className="text-sm font-semibold text-foreground">
                        +91 {farmer.user.phone}
                      </div>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-muted/50 rounded-xl p-3.5">
                    <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                      <Mail className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground font-medium">ईमेल</div>
                      <div className="text-sm font-semibold text-foreground truncate">
                        {farmer.user.email}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Action Section - Send Work Request */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.2 }}>
              <Card>
                <CardContent className="p-6">
                  <div className="text-center space-y-3">
                    <div className="h-14 w-14 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mx-auto">
                      <Send className="h-7 w-7 text-emerald-600" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">
                      इस किसान को काम की मांग भेजें
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                      किसान को अपनी काम की ज़रूरत भेजें। किसान आपसे संपर्क कर सकते हैं।
                    </p>
                    <Button
                      size="lg"
                      className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white gap-2 px-8 shadow-lg shadow-emerald-500/25"
                      onClick={handleOpenDialog}
                    >
                      <Send className="h-4 w-4" />
                      काम की मांग भेजें
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Member Since Footer */}
            <motion.div initial="hidden" animate="visible" variants={fadeInUp} transition={{ delay: 0.25 }}>
              <div className="text-center text-xs text-muted-foreground py-2">
                <Calendar className="h-3.5 w-3.5 inline-block mr-1" />
                इस किसान ने {formatDate(farmer.createdAt)} को पंजीकरण किया
              </div>
            </motion.div>
          </>
        )}
      </div>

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
              <Send className="h-5 w-5 text-emerald-600" />
              काम की मांग भेजें
            </DialogTitle>
            <DialogDescription>
              <span className="flex items-center gap-1.5">
                <Sprout className="h-3.5 w-3.5 text-emerald-500" />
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
              className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white gap-2"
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
