'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuthStore } from '@/store/auth-store'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  MapPin,
  User,
  Briefcase,
  Eye,
  EyeOff,
  Upload,
  X,
  PartyPopper,
  LayoutDashboard,
  AlertCircle,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

interface SkillItem {
  id: string
  nameHindi: string
  nameEnglish: string
  category: string
}

interface GroupedSkills {
  [category: string]: SkillItem[]
}

interface WorkerRegisterViewProps {
  onBack: () => void
  onRegisterSuccess: () => void
}

const STEPS = [
  { title: 'बुनियादी जानकारी', icon: User, description: 'व्यक्तिगत विवरण और फ़ोटो' },
  { title: 'पता', icon: MapPin, description: 'आपके स्थान का विवरण' },
  { title: 'कार्य विवरण', icon: Briefcase, description: 'कौशल और अनुभव' },
  { title: 'जांचें', icon: CheckCircle2, description: 'पुष्टि करें और जमा करें' },
]

const categoryHindi: Record<string, string> = {
  farming: 'कृषि / Agriculture',
  construction: 'निर्माण / Construction',
  labor: 'मजदूरी / Labor',
  daily_needs: 'रोज़ की ज़रूरत / Daily Needs',
  driving: 'चालक / Driving',
  artisan: 'कारीगर / Artisan',
  technology: 'तकनीक / Technology',
  service: 'सेवा / Service',
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0
  if (password.length >= 8) score++
  if (/[a-z]/.test(password)) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^a-zA-Z0-9]/.test(password)) score++

  if (score <= 1) return { score: 20, label: 'कमज़ोर', color: 'bg-red-500' }
  if (score <= 2) return { score: 40, label: 'ठीक', color: 'bg-orange-500' }
  if (score <= 3) return { score: 60, label: 'अच्छा', color: 'bg-yellow-500' }
  if (score <= 4) return { score: 80, label: 'मज़बूत', color: 'bg-emerald-500' }
  return { score: 100, label: 'बहुत मज़बूत', color: 'bg-emerald-600' }
}

export default function WorkerRegisterView({ onBack, onRegisterSuccess }: WorkerRegisterViewProps) {
  const { login } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)

  // Step 1 - Basic Info
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const [profileFile, setProfileFile] = useState<File | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Step 2 - Address
  const [states, setStates] = useState<string[]>([])
  const [districts, setDistricts] = useState<string[]>([])
  const [blocks, setBlocks] = useState<string[]>([])
  const [selectedState, setSelectedState] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [selectedBlock, setSelectedBlock] = useState('')
  const [customBlock, setCustomBlock] = useState('')
  const [village, setVillage] = useState('')
  const [wardNo, setWardNo] = useState('')
  const [pincode, setPincode] = useState('')
  const [loadingStates, setLoadingStates] = useState(true)

  // Step 3 - Work Details
  const [hourlyRate, setHourlyRate] = useState('')
  const [dailyRate, setDailyRate] = useState('')
  const [experience, setExperience] = useState('')
  const [bio, setBio] = useState('')
  const [allSkills, setAllSkills] = useState<SkillItem[]>([])
  const [groupedSkills, setGroupedSkills] = useState<GroupedSkills>({})
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [loadingSkills, setLoadingSkills] = useState(true)

  // Step 4
  const [termsAccepted, setTermsAccepted] = useState(false)

  // Fetch states
  useEffect(() => {
    async function fetchStates() {
      try {
        const res = await fetch('/api/locations?type=states')
        const data = await res.json()
        if (data.success) {
          setStates(data.data || [])
        }
      } catch {
        toast.error('राज्य लोड करने में विफल')
      } finally {
        setLoadingStates(false)
      }
    }
    fetchStates()
  }, [])

  // Fetch districts when state changes
  useEffect(() => {
    async function fetchDistricts() {
      if (!selectedState) {
        setDistricts([])
        return
      }
      try {
        const res = await fetch(`/api/locations?type=districts&state=${encodeURIComponent(selectedState)}`)
        const data = await res.json()
        if (data.success) {
          setDistricts(data.data || [])
        }
      } catch {
        toast.error('ज़िले लोड करने में विफल')
      }
      setSelectedDistrict('')
      setSelectedBlock('')
      setBlocks([])
    }
    fetchDistricts()
  }, [selectedState])

  // Fetch blocks when district changes
  useEffect(() => {
    async function fetchBlocks() {
      if (!selectedState || !selectedDistrict) {
        setBlocks([])
        return
      }
      try {
        const res = await fetch(`/api/locations?type=blocks&state=${encodeURIComponent(selectedState)}&district=${encodeURIComponent(selectedDistrict)}`)
        const data = await res.json()
        if (data.success) {
          setBlocks(data.data || [])
        }
      } catch {
        toast.error('ब्लॉक लोड करने में विफल')
      }
      setSelectedBlock('')
    }
    fetchBlocks()
  }, [selectedDistrict])

  // Fetch skills
  useEffect(() => {
    async function fetchSkills() {
      try {
        const res = await fetch('/api/skills')
        const data = await res.json()
        if (data.success || data.skills) {
          setAllSkills(data.skills || [])
          setGroupedSkills(data.grouped || {})
        }
      } catch {
        toast.error('कौशल लोड करने में विफल')
      } finally {
        setLoadingSkills(false)
      }
    }
    fetchSkills()
  }, [])

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('फ़ोटो 5MB से कम होनी चाहिए')
      return
    }

    setProfileFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setProfilePhoto(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const toggleSkill = useCallback((skillId: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    )
  }, [])

  const validateStep = (): boolean => {
    switch (currentStep) {
      case 0:
        if (!firstName.trim()) { toast.error('कृपया अपना पहला नाम दर्ज करें'); return false }
        if (!lastName.trim()) { toast.error('कृपया अपना अंतिम नाम दर्ज करें'); return false }
        if (!gender) { toast.error('कृपया अपना लिंग चुनें'); return false }
        if (!age || parseInt(age) < 18 || parseInt(age) > 70) { toast.error('उम्र 18 से 70 के बीच होनी चाहिए'); return false }
        if (!phone || phone.length !== 10) { toast.error('कृपया एक मान्य 10 अंकों का फ़ोन नंबर दर्ज करें'); return false }
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error('कृपया एक मान्य ईमेल पता दर्ज करें'); return false }
        if (password.length < 6) { toast.error('पासवर्ड कम से कम 6 अक्षरों का होना चाहिए'); return false }
        if (password !== confirmPassword) { toast.error('पासवर्ड मेल नहीं खाते'); return false }
        return true
      case 1:
        if (!selectedState) { toast.error('कृपया एक राज्य चुनें'); return false }
        if (!selectedDistrict || selectedDistrict === '__all') { toast.error('कृपया एक ज़िला चुनें'); return false }
        if (!village.trim()) { toast.error('कृपया अपना गाँव दर्ज करें'); return false }
        if (!pincode || pincode.length !== 6) { toast.error('पिन कोड ठीक 6 अंकों का होना चाहिए'); return false }
        return true
      case 2:
        if (selectedSkills.length === 0) { toast.error('कृपया कम से कम एक कौशल चुनें'); return false }
        return true
      case 3:
        if (!termsAccepted) { toast.error('कृपया नियम और शर्तें स्वीकार करें'); return false }
        return true
      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1))
    }
  }

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  const handleSubmit = async () => {
    if (!validateStep()) return
    setIsSubmitting(true)

    try {
      let photoUrl = profilePhoto || null

      // Upload photo if a file was selected
      if (profileFile) {
        try {
          const formData = new FormData()
          formData.append('file', profileFile)
          const uploadRes = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          })
          const uploadData = await uploadRes.json()
          if (uploadData.success) {
            photoUrl = uploadData.data.url
          }
        } catch {
          // Upload failed, use base64 preview
        }
      }

      const skillsPayload = selectedSkills.map((id) => {
        const skill = allSkills.find((s) => s.id === id)
        return {
          nameHindi: skill?.nameHindi || '',
          nameEnglish: skill?.nameEnglish || '',
          category: skill?.category || '',
        }
      })

      const payload = {
        email,
        password,
        confirmPassword,
        firstName,
        lastName,
        gender,
        age: parseInt(age),
        phone,
        role: 'worker',
        profilePhoto: photoUrl,
        hourlyRate: hourlyRate ? parseInt(hourlyRate) : null,
        dailyRate: dailyRate ? parseInt(dailyRate) : null,
        bio: bio.trim() || null,
        experience: experience.trim() || null,
        state: selectedState,
        district: selectedDistrict === '__all' ? '' : selectedDistrict,
        block: selectedBlock === '__all' || selectedBlock === '' ? '' : (selectedBlock === 'अन्य (अपना ब्लॉक लिखें)' ? (customBlock.trim() || null) : (selectedBlock || null)),
        village: village.trim() || null,
        wardNo: wardNo.trim() || null,
        pincode: pincode || null,
        skills: skillsPayload,
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (data.success) {
        // Extract user from worker response
        const workerData = data.data
        const userData = workerData.user || workerData

        // Login with user data and worker as profile
        login(userData, workerData)

        // Show success dialog
        setShowSuccessDialog(true)
      } else {
        // Handle specific error codes
        const errorCode = data.errorCode
        const errorMsg = data.message || 'रजिस्ट्रेशन विफल। कृपया पुनः प्रयास करें।'

        if (errorCode === 'EMAIL_EXISTS' || errorCode === 'PHONE_EXISTS') {
          // Show special toast with login suggestion
          toast.error(errorMsg, {
            duration: 6000,
            action: {
              label: 'लॉगिन करें',
              onClick: () => onBack(),
            },
          })
        } else {
          toast.error(errorMsg, { duration: 5000 })
        }
      }
    } catch {
      toast.error('कुछ गलत हो गया। कृपया पुनः प्रयास करें।')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSuccessClose = () => {
    setShowSuccessDialog(false)
    onRegisterSuccess()
  }

  const passwordStrength = getPasswordStrength(password)

  return (
    <div className="min-h-screen bg-background py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
            <ArrowLeft className="size-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-emerald-800 dark:text-emerald-300">मजदूर पंजीकरण</h1>
            <p className="text-sm text-muted-foreground">मजदूर के रूप में अपना खाता बनाएं</p>
          </div>
        </div>

        {/* Google Sign Up Option */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => { window.location.href = '/api/auth/google/authorize?role=worker' }}
            className="w-full h-11 flex items-center justify-center gap-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium text-sm transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
          >
            <svg className="size-5 shrink-0" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Google से मजदूर रजिस्टर करें
          </button>
          <div className="relative my-3">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-3 text-muted-foreground">या ईमेल से रजिस्टर करें</span></div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-5">
          <div className="flex justify-between mb-2">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              return (
                <div key={i} className="flex items-center gap-1.5">
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                      i <= currentStep
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 dark:bg-muted dark:text-muted-foreground'
                    }`}
                  >
                    {i < currentStep ? <Check className="size-4" /> : <Icon className="size-4" />}
                  </div>
                  <span
                    className={`hidden sm:block text-xs font-medium ${
                      i <= currentStep ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-400'
                    }`}
                  >
                    {step.title}
                  </span>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`hidden sm:block w-8 md:w-16 h-0.5 mx-1 rounded ${
                        i < currentStep ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-muted'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
          <Progress value={((currentStep + 1) / STEPS.length) * 100} className="h-1.5" />
        </div>

        {/* Step Content Card */}
        <Card className="shadow-lg border-emerald-100 dark:bg-card dark:border-emerald-800/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{STEPS[currentStep].title}</CardTitle>
            <CardDescription>{STEPS[currentStep].description}</CardDescription>
          </CardHeader>
          <CardContent>
            {/* ──── Step 1: Basic Info ──── */}
            {currentStep === 0 && (
              <div className="space-y-4">
                {/* Profile Photo */}
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="relative w-24 h-24 rounded-full border-2 border-dashed border-emerald-300 dark:border-emerald-700 flex items-center justify-center cursor-pointer hover:border-emerald-500 transition-colors overflow-hidden bg-emerald-50 dark:bg-emerald-900/30"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {profilePhoto ? (
                      <>
                        <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Camera className="size-5 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-emerald-400">
                        <Camera className="size-6" />
                        <span className="text-[10px]">फ़ोटो अपलोड</span>
                      </div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </div>
                  {profilePhoto && (
                    <button onClick={() => { setProfilePhoto(null); setProfileFile(null) }} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                      <X className="size-3" /> हटाएं
                    </button>
                  )}
                </div>

                {/* Name Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName" className="text-sm font-medium">पहला नाम <span className="text-red-500">*</span></Label>
                    <Input id="firstName" placeholder="पहला नाम दर्ज करें" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lastName" className="text-sm font-medium">अंतिम नाम <span className="text-red-500">*</span></Label>
                    <Input id="lastName" placeholder="अंतिम नाम दर्ज करें" value={lastName} onChange={(e) => setLastName(e.target.value)} className="h-10" />
                  </div>
                </div>

                {/* Gender */}
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">लिंग <span className="text-red-500">*</span></Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder="लिंग चुनें" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">पुरुष (Male)</SelectItem>
                      <SelectItem value="female">महिला (Female)</SelectItem>
                      <SelectItem value="other">अन्य (Other)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Age */}
                <div className="space-y-1.5">
                  <Label htmlFor="age" className="text-sm font-medium">उम्र <span className="text-red-500">*</span></Label>
                  <Input id="age" type="number" min={18} max={70} placeholder="उम्र दर्ज करें (18-70)" value={age} onChange={(e) => setAge(e.target.value)} className="h-10" />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-sm font-medium">फ़ोन नंबर <span className="text-red-500">*</span></Label>
                  <div className="flex">
                    <div className="flex items-center h-10 px-3 bg-muted border border-r-0 border-input rounded-l-md text-sm text-muted-foreground shrink-0">
                      +91
                    </div>
                    <Input
                      id="phone"
                      placeholder="10 अंकों का नंबर"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="rounded-l-none h-10"
                      maxLength={10}
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">ईमेल <span className="text-red-500">*</span></Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10" />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-sm font-medium">पासवर्ड <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="कम से कम 6 अक्षर" value={password} onChange={(e) => setPassword(e.target.value)} className="h-10 pr-10" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" tabIndex={-1}>
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${passwordStrength.color}`} style={{ width: `${passwordStrength.score}%` }} />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">{passwordStrength.label}</span>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">पासवर्ड पुष्टि <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <Input id="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="पासवर्ड दोबारा दर्ज करें" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-10 pr-10" />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" tabIndex={-1}>
                      {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle className="size-3" /> पासवर्ड मेल नहीं खाते</p>
                  )}
                </div>
              </div>
            )}

            {/* ──── Step 2: Address ──── */}
            {currentStep === 1 && (
              <div className="space-y-4">
                {/* State */}
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">राज्य <span className="text-red-500">*</span></Label>
                  {loadingStates ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select value={selectedState} onValueChange={setSelectedState}>
                      <SelectTrigger className="h-10 w-full">
                        <SelectValue placeholder="राज्य चुनें" />
                      </SelectTrigger>
                      <SelectContent>
                        <ScrollArea className="max-h-60">
                          {states.map((state) => (
                            <SelectItem key={state} value={state}>{state}</SelectItem>
                          ))}
                        </ScrollArea>
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* District */}
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">ज़िला <span className="text-red-500">*</span></Label>
                  <Select value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder={selectedState ? 'ज़िला चुनें' : 'पहले राज्य चुनें'} />
                    </SelectTrigger>
                    <SelectContent>
                      <ScrollArea className="max-h-60">
                        {districts.map((dist) => (
                          <SelectItem key={dist} value={dist}>{dist}</SelectItem>
                        ))}
                      </ScrollArea>
                    </SelectContent>
                  </Select>
                </div>

                {/* Block */}
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">ब्लॉक / तहसील</Label>
                  <Select value={selectedBlock} onValueChange={(v) => { setSelectedBlock(v); if (v !== 'अन्य (अपना ब्लॉक लिखें)') setCustomBlock('') }} disabled={!selectedDistrict}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder={selectedDistrict ? 'ब्लॉक चुनें' : 'पहले ज़िला चुनें'} />
                    </SelectTrigger>
                    <SelectContent>
                      <ScrollArea className="max-h-60">
                        {selectedDistrict && (
                          <SelectItem key="__all" value="__all">सभी (All)</SelectItem>
                        )}
                        {blocks.map((block) => (
                          <SelectItem key={block} value={block}>{block}</SelectItem>
                        ))}
                      </ScrollArea>
                    </SelectContent>
                  </Select>
                  {/* Custom block input when "अन्य" selected */}
                  {selectedBlock === 'अन्य (अपना ब्लॉक लिखें)' && (
                    <Input
                      placeholder="अपने ब्लॉक का नाम लिखें"
                      value={customBlock}
                      onChange={(e) => setCustomBlock(e.target.value)}
                      className="h-10 mt-1.5"
                    />
                  )}
                </div>

                {/* Village & Ward */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="village" className="text-sm font-medium">गाँव <span className="text-red-500">*</span></Label>
                    <Input id="village" placeholder="गाँव का नाम" value={village} onChange={(e) => setVillage(e.target.value)} className="h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="wardNo" className="text-sm font-medium">वार्ड नंबर</Label>
                    <Input id="wardNo" placeholder="वार्ड नंबर" value={wardNo} onChange={(e) => setWardNo(e.target.value)} className="h-10" />
                  </div>
                </div>

                {/* Pincode */}
                <div className="space-y-1.5">
                  <Label htmlFor="pincode" className="text-sm font-medium">पिन कोड <span className="text-red-500">*</span></Label>
                  <Input id="pincode" placeholder="6 अंकों का पिन कोड" value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} className="h-10" />
                </div>
              </div>
            )}

            {/* ──── Step 3: Work Details ──── */}
            {currentStep === 2 && (
              <div className="space-y-4">
                {/* Rates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="hourlyRate" className="text-sm font-medium">घंटेवार दर (₹)</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                      <Input id="hourlyRate" type="number" placeholder="0" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className="h-10 pl-7" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="dailyRate" className="text-sm font-medium">दैनिक दर (₹)</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                      <Input id="dailyRate" type="number" placeholder="0" value={dailyRate} onChange={(e) => setDailyRate(e.target.value)} className="h-10 pl-7" />
                    </div>
                  </div>
                </div>

                {/* Experience */}
                <div className="space-y-1.5">
                  <Label htmlFor="experience" className="text-sm font-medium">अनुभव</Label>
                  <Textarea id="experience" placeholder="अपने कार्य अनुभव का वर्णन करें..." value={experience} onChange={(e) => setExperience(e.target.value)} rows={3} />
                </div>

                {/* Bio */}
                <div className="space-y-1.5">
                  <Label htmlFor="bio" className="text-sm font-medium">परिचय</Label>
                  <Textarea id="bio" placeholder="अपने बारे में बताएं..." value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
                </div>

                {/* Skills */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">अपने कौशल चुनें <span className="text-red-500">*</span></Label>
                    <Badge variant="secondary" className="text-xs">{selectedSkills.length} चुने गए</Badge>
                  </div>

                  {loadingSkills ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(groupedSkills).map(([category, skills]) => (
                        <div key={category}>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            {categoryHindi[category] || category}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto rounded-lg border p-2">
                            {skills.map((skill) => {
                              const isSelected = selectedSkills.includes(skill.id)
                              return (
                                <button
                                  key={skill.id}
                                  type="button"
                                  onClick={() => toggleSkill(skill.id)}
                                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-left text-sm transition-all border ${
                                    isSelected
                                      ? 'bg-emerald-100 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                                      : 'bg-background border-border text-foreground hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-200 dark:hover:border-emerald-800'
                                  }`}
                                >
                                  <div className={`flex items-center justify-center w-4 h-4 rounded border shrink-0 ${
                                    isSelected ? 'bg-emerald-600 border-emerald-600' : 'border-gray-300 dark:border-gray-600'
                                  }`}>
                                    {isSelected && <Check className="size-3 text-white" />}
                                  </div>
                                  <span className="truncate">{skill.nameHindi}</span>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Selected Skills Badges */}
                  {selectedSkills.length > 0 && (
                    <div className="pt-2">
                      <p className="text-xs text-muted-foreground mb-2 font-medium">चुने गए कौशल:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedSkills.map((id) => {
                          const skill = allSkills.find((s) => s.id === id)
                          if (!skill) return <span key={id} />
                          return (
                            <Badge key={id} variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700 cursor-pointer gap-1 pr-1 text-xs" onClick={() => toggleSkill(id)}>
                              {skill.nameHindi}
                              <X className="size-3 opacity-60" />
                            </Badge>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ──── Step 4: Review & Submit ──── */}
            {currentStep === 3 && (
              <div className="space-y-4">
                {/* Basic Info Review */}
                <div>
                  <h4 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-2">
                    <User className="size-4" /> बुनियादी जानकारी
                  </h4>
                  <div className="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
                    <div className="flex items-center gap-3">
                      {profilePhoto ? (
                        <img src={profilePhoto} alt="Profile" className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                          <User className="size-5 text-emerald-600" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{firstName} {lastName}</p>
                        <p className="text-muted-foreground text-xs">{gender} · {age} वर्ष</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border text-xs">
                      <div><span className="text-muted-foreground">फ़ोन:</span> <span>+91 {phone}</span></div>
                      <div><span className="text-muted-foreground">ईमेल:</span> <span className="break-all">{email}</span></div>
                    </div>
                  </div>
                </div>

                {/* Address Review */}
                <div>
                  <h4 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-2">
                    <MapPin className="size-4" /> पता
                  </h4>
                  <div className="bg-muted/50 rounded-lg p-3 text-sm">
                    <p>{village}{wardNo ? `, वार्ड ${wardNo}` : ''}{selectedBlock && selectedBlock !== '__all' ? `, ${selectedBlock}` : ''}</p>
                    <p>{selectedDistrict}, {selectedState}</p>
                    {pincode && <p className="text-muted-foreground text-xs">पिन कोड: {pincode}</p>}
                  </div>
                </div>

                {/* Work Details Review */}
                <div>
                  <h4 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-2">
                    <Briefcase className="size-4" /> कार्य विवरण
                  </h4>
                  <div className="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                      {hourlyRate && <div><span className="text-muted-foreground text-xs">घंटेवार:</span> <span className="font-medium">₹{hourlyRate}/घंटा</span></div>}
                      {dailyRate && <div><span className="text-muted-foreground text-xs">दैनिक:</span> <span className="font-medium">₹{dailyRate}/दिन</span></div>}
                    </div>
                    {experience && <div><span className="text-muted-foreground text-xs">अनुभव:</span> <p className="text-xs mt-0.5">{experience}</p></div>}
                    {bio && <div><span className="text-muted-foreground text-xs">परिचय:</span> <p className="text-xs mt-0.5">{bio}</p></div>}
                    <div>
                      <span className="text-muted-foreground text-xs">कौशल:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedSkills.map((id) => {
                          const skill = allSkills.find((s) => s.id === id)
                          return skill ? <Badge key={id} variant="secondary" className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-[10px] px-1.5 py-0">{skill.nameHindi}</Badge> : null
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Terms */}
                <div className="flex items-start gap-3">
                  <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(checked) => setTermsAccepted(checked === true)} className="mt-0.5" />
                  <Label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    मैं नियम और शर्तों से सहमत हूँ। मैं पुष्टि करता/करती हूँ कि सभी जानकारी सटीक और पूर्ण है।
                  </Label>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-5">
          <Button variant="outline" onClick={currentStep === 0 ? onBack : handlePrev} className="gap-2">
            <ArrowLeft className="size-4" />
            {currentStep === 0 ? 'वापस' : 'पिछला'}
          </Button>

          {currentStep < STEPS.length - 1 ? (
            <Button onClick={handleNext} className="bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2">
              आगे
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2 min-w-[150px]">
              {isSubmitting ? (
                <><Loader2 className="size-4 animate-spin" /> हो रहा है...</>
              ) : (
                <><Upload className="size-4" /> रजिस्टर करें</>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* ═══ Success Popup Dialog ═══ */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader className="text-center items-center">
            <div className="mx-auto mb-3 flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/40 shadow-lg">
              <PartyPopper className="size-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <DialogTitle className="text-2xl text-emerald-800 dark:text-emerald-300">
              🎉 रजिस्ट्रेशन सफल!
            </DialogTitle>
            <DialogDescription className="text-center mt-3 space-y-1">
              <p className="text-base font-medium">
                स्वागत है, <span className="text-foreground">{firstName}</span>!
              </p>
              <p className="text-sm text-muted-foreground">
                आपका गाँव रोज़गार पोर्टल पर खाता सफलतापूर्वक बन गया है।
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 mt-2">
            <Button onClick={handleSuccessClose} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 w-full sm:w-auto px-8">
              <LayoutDashboard className="size-4" />
              डैशबोर्ड पर जाएं
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
