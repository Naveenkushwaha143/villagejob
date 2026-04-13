'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuthStore, type WorkerProfile, type FarmerProfile, type User } from '@/store/auth-store'
import { toast } from 'sonner'
import {
  User as UserIcon,
  MapPin,
  Phone,
  Mail,
  Edit,
  Eye,
  Users,
  HardHat,
  Sprout,
  ShieldCheck,
  Briefcase,
  Calendar,
  Clock,
  IndianRupee,
  Wheat,
  Building2,
  Check,
  LogOut,
  Camera,
  X,
  Loader2,
  UserCheck,
  Home,
  Search,
  ChevronDown,
  Save,
} from 'lucide-react'

interface DashboardViewProps {
  onViewProfile: (workerId: string) => void
  onViewFarmerProfile?: (farmerId: string) => void
}

interface SkillItem {
  id: string
  nameHindi: string
  nameEnglish: string
  category: string
}

interface GroupedSkills {
  [category: string]: SkillItem[]
}

interface StatsData {
  totalWorkers: number
  totalFarmers: number
  availableWorkers: number
  totalUsers: number
  statesCovered: number
  skillCount: number
  maleWorkers: number
  femaleWorkers: number
  skillCategories: { category: string; _count: number }[]
  recentUsers: {
    id: string
    firstName: string
    lastName: string
    role: string
    phone: string
    profilePhoto: string | null
    createdAt: string
    workerId: string | null
    farmerId: string | null
  }[]
  topStates: { state: string; count: number }[]
}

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

const farmTypeOptions = [
  { value: 'crop_farming', label: 'फसल खेती (Crop Farming)' },
  { value: 'dairy', label: 'डेयरी (Dairy)' },
  { value: 'poultry', label: 'पोल्ट्री (Poultry)' },
  { value: 'fish_farming', label: 'मछली पालन (Fish Farming)' },
  { value: 'mixed', label: 'मिश्रित (Mixed)' },
  { value: 'other', label: 'अन्य (Other)' },
]

const genderOptions = [
  { value: 'male', label: 'पुरुष (Male)' },
  { value: 'female', label: 'महिला (Female)' },
  { value: 'other', label: 'अन्य (Other)' },
]

export default function DashboardView({ onViewProfile, onViewFarmerProfile }: DashboardViewProps) {
  const { user, profile, isAuthenticated, logout, setUser, setProfile } = useAuthStore()

  const [isAvailable, setIsAvailable] = useState(true)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  /* Worker availability toggle */
  useEffect(() => {
    if (profile && 'isAvailable' in profile) {
      setIsAvailable((profile as WorkerProfile).isAvailable)
    }
  }, [profile])

  const handleAvailabilityToggle = async (checked: boolean) => {
    setIsAvailable(checked)
    setAvailabilityLoading(true)
    try {
      const wp = profile as WorkerProfile
      if (!wp?.id) return
      const res = await fetch(`/api/workers/${wp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: checked }),
      })
      const data = await res.json()
      if (data.success && data.data) {
        setProfile(data.data)
        toast.success(checked ? '✅ आप खाली है — किसान आपको ढूंढ सकते हैं!' : '⏳ आप काम पर है — स्टेटस अपडेट हो गया!')
      } else {
        setIsAvailable(!checked)
        toast.error('उपलब्धता अपडेट करने में विफल')
      }
    } catch {
      setIsAvailable(!checked)
      toast.error('उपलब्धता अपडेट करने में विफल')
    } finally {
      setAvailabilityLoading(false)
    }
  }

  if (!isAuthenticated || !user) return null

  const isWorker = user.role === 'worker'
  const isFarmer = user.role === 'farmer'
  const isAdmin = user.role === 'admin'
  const workerProfile = isWorker ? (profile as WorkerProfile) : null
  const farmerProfile = isFarmer ? (profile as FarmerProfile) : null

  return (
    <div className="min-h-screen bg-linear-to-br from-cyan-50 via-emerald-50 to-lime-100 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950">
      {/* Header Bar */}
      <header className="bg-white/85 dark:bg-card/85 backdrop-blur-md border-b border-border shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white">
              <Sprout className="size-5" />
            </div>
            <h1 className="text-lg font-bold text-foreground">गाँव रोज़गार</h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {isWorker && 'मजदूर'}
              {isFarmer && 'किसान'}
              {isAdmin && 'एडमिन'}
            </Badge>
            <div className="flex items-center gap-2">
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.firstName}
                  className="w-8 h-8 rounded-full object-cover border-2 border-emerald-200 dark:border-emerald-700"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                  <UserIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              )}
              <span className="text-sm font-medium text-foreground hidden sm:block">
                {user.firstName}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-muted-foreground hover:text-red-600 gap-1.5 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 dark:border-red-800/50"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">लॉगआउट</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Welcome Banner */}
        <div className="bg-linear-to-r from-cyan-600 via-emerald-600 to-lime-500 dark:from-cyan-900 dark:via-emerald-900 dark:to-teal-900 rounded-2xl p-6 text-white shadow-xl shadow-emerald-500/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                स्वागत है, {user.firstName} {user.lastName}!
              </h2>
              <p className="text-emerald-100 dark:text-emerald-300 mt-1">
                {isWorker && 'अपनी मजदूर प्रोफ़ाइल प्रबंधित करें और अवसर खोजें'}
                {isFarmer && 'अपना खेत प्रबंधित करें और कुशल मजदूर खोजें'}
                {isAdmin && 'प्लेटफ़ॉर्म की निगरानी और प्रबंधन करें'}
              </p>
            </div>
            <div className="hidden md:block">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                {isWorker && <HardHat className="size-8" />}
                {isFarmer && <Sprout className="size-8" />}
                {isAdmin && <ShieldCheck className="size-8" />}
              </div>
            </div>
          </div>
        </div>

        {/* Worker Dashboard */}
        {isWorker && workerProfile && (
          <WorkerDashboard
            user={user}
            profile={workerProfile}
            isAvailable={isAvailable}
            availabilityLoading={availabilityLoading}
            onAvailabilityToggle={handleAvailabilityToggle}
            setUser={setUser}
            setProfile={setProfile}
          />
        )}

        {/* Farmer Dashboard */}
        {isFarmer && farmerProfile && (
          <FarmerDashboard
            user={user}
            profile={farmerProfile}
            setUser={setUser}
            setProfile={setProfile}
          />
        )}

        {/* Admin Dashboard */}
        {isAdmin && <AdminDashboard onViewProfile={onViewProfile} onViewFarmerProfile={onViewFarmerProfile} />}
      </main>
    </div>
  )
}

/* ============================================================
   WORKER DASHBOARD
   ============================================================ */
function WorkerDashboard({
  user,
  profile,
  isAvailable,
  availabilityLoading,
  onAvailabilityToggle,
  setUser,
  setProfile,
}: {
  user: User
  profile: WorkerProfile
  isAvailable: boolean
  availabilityLoading: boolean
  onAvailabilityToggle: (checked: boolean) => void
  setUser: (u: User | null) => void
  setProfile: (p: WorkerProfile | FarmerProfile | null) => void
}) {
  const [editOpen, setEditOpen] = useState(false)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Sidebar - Profile Card */}
      <Card className="lg:col-span-1 card-3d-emerald dark:border-emerald-800/40">
        <CardHeader className="text-center pb-3">
          <div className="flex justify-center mb-2">
            <div className="relative">
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.firstName}
                  className="w-24 h-24 rounded-full object-cover border-4 border-emerald-100 dark:border-emerald-700"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center border-4 border-emerald-200 dark:border-emerald-700">
                  <UserIcon className="size-10 text-emerald-600 dark:text-emerald-400" />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-white">
                <Check className="size-3 text-white" />
              </div>
            </div>
          </div>
          <CardTitle className="text-lg">{user.firstName} {user.lastName}</CardTitle>
          <CardDescription className="flex items-center justify-center gap-2">
            <Badge className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-0">मजदूर</Badge>
            <span>{profile.state}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Contact Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="size-4 text-emerald-500 shrink-0" />
              <span>+91 {user.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="size-4 text-emerald-500 shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="size-4 text-emerald-500 shrink-0" />
              <span className="truncate">
                {profile.village}{profile.block ? `, ${profile.block}` : ''}, {profile.district}
              </span>
            </div>
          </div>

          <Separator />

          {/* Rate Cards */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-foreground">दरें</h4>
            <div className="grid grid-cols-2 gap-3">
              {profile.hourlyRate > 0 && (
                <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-3 text-center">
                  <IndianRupee className="size-4 text-emerald-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{profile.hourlyRate}</p>
                  <p className="text-xs text-muted-foreground">प्रति घंटा</p>
                </div>
              )}
              {profile.dailyRate > 0 && (
                <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-3 text-center">
                  <IndianRupee className="size-4 text-emerald-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{profile.dailyRate}</p>
                  <p className="text-xs text-muted-foreground">प्रति दिन</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Availability Selector - Prominent Card Style */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground flex items-center gap-2">
              <Clock className="size-4 text-emerald-500" />
              अपनी उपलब्धता चुनें
            </p>
            <div className="grid grid-cols-2 gap-2">
              {/* खाली है (Available) */}
              <button
                type="button"
                disabled={availabilityLoading}
                onClick={() => { if (!isAvailable) onAvailabilityToggle(true) }}
                className={`
                  relative flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border-2 transition-all duration-300 cursor-pointer
                  ${isAvailable
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 shadow-lg shadow-emerald-200/50 dark:shadow-emerald-900/50 scale-[1.02]'
                    : 'border-border bg-card hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20'
                  }
                  ${availabilityLoading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                  ${isAvailable
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-300/50'
                    : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-500 dark:text-emerald-400'
                  }
                `}>
                  {isAvailable ? <Check className="size-5" /> : <UserIcon className="size-5" />}
                </div>
                <span className={`text-xs font-bold transition-colors ${isAvailable ? 'text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground'}`}>
                  खाली है
                </span>
                <span className="text-[10px] text-muted-foreground">काम के लिए तैयार</span>
                {isAvailable && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                    <Check className="size-3 text-white" />
                  </div>
                )}
              </button>

              {/* काम पर है (At Work) */}
              <button
                type="button"
                disabled={availabilityLoading}
                onClick={() => { if (isAvailable) onAvailabilityToggle(false) }}
                className={`
                  relative flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border-2 transition-all duration-300 cursor-pointer
                  ${!isAvailable
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 shadow-lg shadow-amber-200/50 dark:shadow-amber-900/50 scale-[1.02]'
                    : 'border-border bg-card hover:border-amber-300 dark:hover:border-amber-700 hover:bg-amber-50/50 dark:hover:bg-amber-900/20'
                  }
                  ${availabilityLoading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                  ${!isAvailable
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-300/50'
                    : 'bg-amber-100 dark:bg-amber-900/40 text-amber-500 dark:text-amber-400'
                  }
                `}>
                  {availabilityLoading ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : !isAvailable ? (
                    <Check className="size-5" />
                  ) : (
                    <Briefcase className="size-5" />
                  )}
                </div>
                <span className={`text-xs font-bold transition-colors ${!isAvailable ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground'}`}>
                  काम पर है
                </span>
                <span className="text-[10px] text-muted-foreground">अभी व्यस्त हूँ</span>
                {!isAvailable && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center">
                    <Check className="size-3 text-white" />
                  </div>
                )}
              </button>
            </div>
          </div>

          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2"
            onClick={() => setEditOpen(true)}
          >
            <Edit className="size-4" />
            प्रोफ़ाइल संपादित करें
          </Button>
        </CardContent>
      </Card>

      {/* Main Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Current Status Banner */}
        <div className={`
          relative overflow-hidden rounded-xl p-4 flex items-center gap-4 transition-all duration-500
          ${isAvailable
            ? 'bg-linear-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-200/40 dark:shadow-emerald-900/40'
            : 'bg-linear-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200/40 dark:shadow-amber-900/40'
          }
        `}>
          <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -mr-6 -mt-6" />
          <div className="absolute bottom-0 left-1/3 w-16 h-16 rounded-full bg-white/10 -mb-4" />
          <div className={`
            w-14 h-14 rounded-full flex items-center justify-center shrink-0 relative z-10 bg-white/20
          `}>
            {isAvailable ? (
              <Check className="size-7" />
            ) : (
              <Briefcase className="size-7" />
            )}
          </div>
          <div className="relative z-10">
            <h3 className="text-lg font-bold">
              {isAvailable ? '✅ आप खाली है!' : '⏳ आप काम पर है!'}
            </h3>
            <p className="text-sm opacity-90">
              {isAvailable
                ? 'किसान और ग्राहक आपको खोज सकते हैं। आपकी प्रोफ़ाइल दिख रही है।'
                : 'आप अभी काम पर हैं। आपकी प्रोफ़ाइल "काम पर है" दिखेगी।'
              }
            </p>
          </div>
          <button
            onClick={() => onAvailabilityToggle(!isAvailable)}
            disabled={availabilityLoading}
            className="ml-auto relative z-10 shrink-0 px-4 py-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur text-sm font-bold transition-all disabled:opacity-50"
          >
            {availabilityLoading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <span className="hidden sm:inline">{isAvailable ? 'काम पर जाएं →' : 'खाली हो जाएं →'}</span>
                <span className="sm:hidden">बदलें</span>
              </>
            )}
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-emerald">
            <div className="flex items-center gap-2 mb-1">
              <Briefcase className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">कौशल</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {profile.skills?.length || 0}
            </p>
            <p className="text-xs text-muted-foreground">कुल कौशल</p>
          </Card>
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-amber">
            <div className="flex items-center gap-2 mb-1">
              <IndianRupee className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">दरें</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {profile.dailyRate > 0 ? `₹${profile.dailyRate}` : '—'}
            </p>
            <p className="text-xs text-muted-foreground">प्रतिदिन</p>
          </Card>
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-teal">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">उपलब्धता</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {isAvailable ? (
                <Badge className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-0 text-sm">खाली है ✓</Badge>
              ) : (
                <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-0 text-sm">काम पर है ⏳</Badge>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {isAvailable ? 'फ़ौरीन काम उपलब्ध' : 'व्यस्त'}
            </p>
          </Card>
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-purple">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">सदस्य</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {new Date(user.createdAt).toLocaleDateString('hi-IN', { month: 'short', year: 'numeric' })}
            </p>
            <p className="text-xs text-muted-foreground">सक्रिय खाता</p>
          </Card>
        </div>

        {/* Skills Card */}
        <Card className="dark:border-emerald-800/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Briefcase className="size-4 text-emerald-500" />
              कौशल
            </CardTitle>
          </CardHeader>
          <CardContent>
            {profile.skills && profile.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((ws) => (
                  <Badge
                    key={ws.skill.id}
                    variant="secondary"
                    className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 px-3 py-1"
                  >
                    {ws.skill.nameHindi}
                    <span className="text-emerald-500 ml-1 text-xs">({ws.skill.nameEnglish})</span>
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">अभी तक कोई कौशल नहीं जोड़ा गया।</p>
            )}
          </CardContent>
        </Card>

        {/* Experience & Bio Card */}
        <Card className="dark:border-emerald-800/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="size-4 text-emerald-500" />
              अनुभव और परिचय
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.experience && (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">अनुभव</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{profile.experience}</p>
              </div>
            )}
            {profile.bio && (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">परिचय</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{profile.bio}</p>
              </div>
            )}
            {!profile.experience && !profile.bio && (
              <p className="text-sm text-muted-foreground">
                अभी तक कोई विवरण नहीं जोड़ा गया। अधिक जानकारी जोड़ने के लिए अपनी प्रोफ़ाइल संपादित करें।
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Worker Edit Profile Dialog */}
      <WorkerEditProfileDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        user={user}
        profile={profile}
        setUser={setUser}
        setProfile={setProfile}
      />
    </div>
  )
}

/* ============================================================
   FARMER DASHBOARD
   ============================================================ */
function FarmerDashboard({
  user,
  profile,
  setUser,
  setProfile,
}: {
  user: User
  profile: FarmerProfile
  setUser: (u: User | null) => void
  setProfile: (p: WorkerProfile | FarmerProfile | null) => void
}) {
  const [editOpen, setEditOpen] = useState(false)

  const farmTypeLabel = farmTypeOptions.find((o) => o.value === profile.farmType)?.label || profile.farmType || ''

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Sidebar */}
      <Card className="lg:col-span-1 card-3d-amber dark:border-emerald-800/40">
        <CardHeader className="text-center pb-3">
          <div className="flex justify-center mb-2">
            <div className="relative">
              {user.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.firstName}
                  className="w-24 h-24 rounded-full object-cover border-4 border-emerald-100 dark:border-emerald-700"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center border-4 border-emerald-200 dark:border-emerald-700">
                  <UserIcon className="size-10 text-emerald-600 dark:text-emerald-400" />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-white">
                <Check className="size-3 text-white" />
              </div>
            </div>
          </div>
          <CardTitle className="text-lg">{user.firstName} {user.lastName}</CardTitle>
          <CardDescription className="flex items-center justify-center gap-2">
            <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-0">किसान</Badge>
            <span>{profile.state}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="size-4 text-emerald-500 shrink-0" />
              <span>+91 {user.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="size-4 text-emerald-500 shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="size-4 text-emerald-500 shrink-0" />
              <span className="truncate">
                {profile.village}{profile.block ? `, ${profile.block}` : ''}, {profile.district}
              </span>
            </div>
          </div>

          <Separator />

          {/* Farm Details Card */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-foreground">खेत का विवरण</h4>
            <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <Wheat className="size-4 text-emerald-600" />
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                  {profile.farmName || 'खेत का नाम सेट नहीं'}
                </p>
              </div>
              {farmTypeLabel && (
                <p className="text-xs text-emerald-600 mt-1 ml-6">{farmTypeLabel}</p>
              )}
            </div>
          </div>

          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2"
            onClick={() => setEditOpen(true)}
          >
            <Edit className="size-4" />
            प्रोफ़ाइल संपादित करें
          </Button>
        </CardContent>
      </Card>

      {/* Main Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-amber">
            <div className="flex items-center gap-2 mb-1">
              <Wheat className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">खेत का प्रकार</span>
            </div>
            <p className="text-lg font-bold text-foreground">{farmTypeLabel || 'सेट नहीं'}</p>
            <p className="text-xs text-muted-foreground">
              {profile.farmName || 'नाम सेट नहीं'}
            </p>
          </Card>
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-emerald">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">सदस्य</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {new Date(user.createdAt).toLocaleDateString('hi-IN', { month: 'short', year: 'numeric' })}
            </p>
            <p className="text-xs text-muted-foreground">सक्रिय खाता</p>
          </Card>
          <Card className="p-4 hover:shadow-md transition-shadow card-3d-sky">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="size-4 text-emerald-500" />
              <span className="text-xs text-muted-foreground">स्थान</span>
            </div>
            <p className="text-lg font-bold text-foreground">{profile.district}</p>
            <p className="text-xs text-muted-foreground">{profile.state}</p>
          </Card>
        </div>

        {/* Farm Details Card */}
        <Card className="dark:border-emerald-800/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Wheat className="size-4 text-emerald-500" />
              खेत का विवरण
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">खेत का नाम</p>
                <p className="font-medium">{profile.farmName || 'सेट नहीं'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">खेत का प्रकार</p>
                <p className="font-medium">{farmTypeLabel || 'सेट नहीं'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location Details Card */}
        <Card className="dark:border-emerald-800/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="size-4 text-emerald-500" />
              स्थान विवरण
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">गाँव</p>
                <p className="font-medium">{profile.village || 'सेट नहीं'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">वार्ड नंबर</p>
                <p className="font-medium">{profile.wardNo || 'सेट नहीं'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">ब्लॉक</p>
                <p className="font-medium">{profile.block || 'सेट नहीं'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">ज़िला</p>
                <p className="font-medium">{profile.district}</p>
              </div>
              <div>
                <p className="text-muted-foreground">राज्य</p>
                <p className="font-medium">{profile.state}</p>
              </div>
              <div>
                <p className="text-muted-foreground">पिन कोड</p>
                <p className="font-medium">{profile.pincode || 'सेट नहीं'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Farmer Edit Profile Dialog */}
      <FarmerEditProfileDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        user={user}
        profile={profile}
        setUser={setUser}
        setProfile={setProfile}
      />
    </div>
  )
}

/* ============================================================
   ADMIN DASHBOARD
   ============================================================ */
function AdminDashboard({ onViewProfile, onViewFarmerProfile }: { onViewProfile: (workerId: string) => void; onViewFarmerProfile?: (farmerId: string) => void }) {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  const SUPER_ADMIN_EMAIL = 'naveen.python143@gmail.com'
  const isSuperAdmin = user?.email?.toLowerCase().trim() === SUPER_ADMIN_EMAIL

  // Admin Email Management State
  const [adminEmails, setAdminEmails] = useState<{ id: string; email: string; addedBy: string; isActive: boolean; isSuperAdmin: boolean; createdAt: string }[]>([])
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)
  const [addingEmail, setAddingEmail] = useState(false)

  // Fetch admin emails
  useEffect(() => {
    if (isSuperAdmin) {
      fetchAdminEmails()
    }
  }, [isSuperAdmin])

  const fetchAdminEmails = async () => {
    try {
      setEmailLoading(true)
      const res = await fetch('/api/admin/emails', {
        headers: { 'x-admin-email': user?.email || '' },
      })
      const data = await res.json()
      if (data.success) {
        setAdminEmails(data.data)
      }
    } catch {
      // ignore
    } finally {
      setEmailLoading(false)
    }
  }

  const handleAddAdminEmail = async () => {
    if (!newAdminEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newAdminEmail)) {
      toast.error('कृपया मान्य ईमेल दर्ज करें')
      return
    }
    setAddingEmail(true)
    try {
      const res = await fetch('/api/admin/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': user?.email || '',
        },
        body: JSON.stringify({ email: newAdminEmail.trim().toLowerCase() }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.message)
        setNewAdminEmail('')
        fetchAdminEmails()
      } else {
        toast.error(data.message || 'ईमेल जोड़ने में विफल')
      }
    } catch {
      toast.error('ईमेल जोड़ने में विफल')
    } finally {
      setAddingEmail(false)
    }
  }

  const handleRemoveAdminEmail = async (email: string) => {
    if (!confirm(`क्या आप वाकई ${email} को एडमिन एक्सेस से हटाना चाहते हैं?`)) return
    try {
      const res = await fetch(`/api/admin/emails?email=${encodeURIComponent(email)}`, {
        method: 'DELETE',
        headers: { 'x-admin-email': user?.email || '' },
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.message)
        fetchAdminEmails()
      } else {
        toast.error(data.message || 'ईमेल हटाने में विफल')
      }
    } catch {
      toast.error('ईमेल हटाने में विफल')
    }
  }

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/stats')
        const data = await res.json()
        if (data.success) {
          setStats(data.data)
        }
      } catch {
        toast.error('आँकड़े लोड करने में विफल')
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-20 w-full rounded-lg dark:bg-muted" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-20 w-full rounded-lg dark:bg-muted" />
            </Card>
          ))}
        </div>
        <Card className="p-6">
          <Skeleton className="h-64 w-full rounded-lg dark:bg-muted" />
        </Card>
      </div>
    )
  }

  if (!stats) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">आँकड़े लोड नहीं हो सके। कृपया पुनः प्रयास करें।</p>
      </Card>
    )
  }

  const maxStateCount = Math.max(...stats.topStates.map((s) => s.count), 1)

  return (
    <div className="space-y-6">
      {/* Stats Cards Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-emerald-500 hover:shadow-md transition-shadow card-3d-emerald">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">कुल मजदूर</p>
              <p className="text-3xl font-bold text-foreground mt-1">{stats.totalWorkers}</p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">सक्रिय मजदूर</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <HardHat className="size-6 text-emerald-600" />
            </div>
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-amber-500 hover:shadow-md transition-shadow card-3d-amber">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">कुल किसान</p>
              <p className="text-3xl font-bold text-foreground mt-1">{stats.totalFarmers}</p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">सक्रिय किसान</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
              <Sprout className="size-6 text-amber-600" />
            </div>
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-teal-500 hover:shadow-md transition-shadow card-3d-teal">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">उपलब्ध मजदूर</p>
              <p className="text-3xl font-bold text-foreground mt-1">{stats.availableWorkers}</p>
              <p className="text-xs text-teal-600 dark:text-teal-400 mt-1">काम के लिए तैयार</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
              <UserCheck className="size-6 text-teal-600" />
            </div>
          </div>
        </Card>
        <Card className="p-4 border-l-4 border-l-purple-500 hover:shadow-md transition-shadow card-3d-purple">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">कुल कौशल</p>
              <p className="text-3xl font-bold text-foreground mt-1">{stats.skillCount}</p>
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                {stats.skillCategories.length} श्रेणियां
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
              <Briefcase className="size-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Stats Cards Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 hover:shadow-md transition-shadow card-3d-rose">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">कुल उपयोगकर्ता</p>
              <p className="text-3xl font-bold text-foreground mt-1">{stats.totalUsers}</p>
              <p className="text-xs text-muted-foreground mt-1">सक्रिय खाते</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
              <Users className="size-6 text-blue-600" />
            </div>
          </div>
        </Card>
        <Card className="p-4 hover:shadow-md transition-shadow card-3d-sky">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">कुल राज्य</p>
              <p className="text-3xl font-bold text-foreground mt-1">{stats.statesCovered}</p>
              <p className="text-xs text-muted-foreground mt-1">पूरे भारत में</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center">
              <Building2 className="size-6 text-orange-600" />
            </div>
          </div>
        </Card>
        <Card className="p-4 hover:shadow-md transition-shadow card-3d-orange">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">पुरुष / महिला मजदूर</p>
              <p className="text-3xl font-bold text-foreground mt-1">
                {stats.maleWorkers} / {stats.femaleWorkers}
              </p>
              <p className="text-xs text-muted-foreground mt-1">लिंग वितरण</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-pink-100 dark:bg-pink-900/40 flex items-center justify-center">
              <UserIcon className="size-6 text-pink-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="recent" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 dark:bg-muted dark:border-border">
          <TabsTrigger value="recent" className="gap-1.5 dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">
            <Users className="size-4" />
            <span className="hidden sm:inline">हालिया पंजीकरण</span>
            <span className="sm:hidden">हालिया</span>
          </TabsTrigger>
          <TabsTrigger value="states" className="gap-1.5 dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">
            <MapPin className="size-4" />
            <span className="hidden sm:inline">राज्य वितरण</span>
            <span className="sm:hidden">राज्य</span>
          </TabsTrigger>
          <TabsTrigger value="skills" className="gap-1.5 dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">
            <Briefcase className="size-4" />
            <span className="hidden sm:inline">कौशल श्रेणियां</span>
            <span className="sm:hidden">कौशल</span>
          </TabsTrigger>
        </TabsList>

        {/* Recent Registrations Tab */}
        <TabsContent value="recent">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="size-4 text-emerald-500" />
                हालिया पंजीकरण
              </CardTitle>
              <CardDescription>प्लेटफ़ॉर्म से जुड़ने वाले नए उपयोगकर्ता</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="dark:bg-muted/50">
                      <TableHead className="dark:text-muted-foreground">नाम</TableHead>
                      <TableHead className="hidden sm:table-cell dark:text-muted-foreground">भूमिका</TableHead>
                      <TableHead className="hidden md:table-cell dark:text-muted-foreground">फ़ोन</TableHead>
                      <TableHead className="hidden lg:table-cell dark:text-muted-foreground">स्थान</TableHead>
                      <TableHead className="hidden sm:table-cell dark:text-muted-foreground">तारीख</TableHead>
                      <TableHead className="text-right dark:text-muted-foreground">कार्य</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentUsers.length > 0 ? (
                      stats.recentUsers.map((ru) => (
                        <TableRow key={ru.id} className="dark:border-border dark:hover:bg-muted/30">
                          <TableCell className="dark:text-foreground">
                            <div className="flex items-center gap-2">
                              {ru.profilePhoto ? (
                                <img
                                  src={ru.profilePhoto}
                                  alt={ru.firstName}
                                  className="w-8 h-8 rounded-full object-cover shrink-0"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                                  <UserIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
                                </div>
                              )}
                              <span className="font-medium text-sm dark:text-foreground">
                                {ru.firstName} {ru.lastName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge
                              variant="secondary"
                              className={
                                ru.role === 'worker'
                                  ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                                  : ru.role === 'farmer'
                                    ? 'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                                    : 'bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                              }
                            >
                              {ru.role === 'worker'
                                ? 'मजदूर'
                                : ru.role === 'farmer'
                                  ? 'किसान'
                                  : 'एडमिन'}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-sm text-muted-foreground dark:text-muted-foreground">
                            {ru.phone ? `+91 ${ru.phone}` : '—'}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-sm text-muted-foreground dark:text-muted-foreground">
                            —
                          </TableCell>
                          <TableCell className="hidden sm:table-cell text-sm text-muted-foreground dark:text-muted-foreground">
                            {new Date(ru.createdAt).toLocaleDateString('hi-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (ru.role === 'worker' && ru.workerId) {
                                  onViewProfile(ru.workerId)
                                } else if (ru.role === 'farmer' && ru.farmerId) {
                                  onViewFarmerProfile?.(ru.farmerId)
                                }
                              }}
                              disabled={
                                (ru.role === 'worker' && !ru.workerId) ||
                                (ru.role === 'farmer' && !ru.farmerId) ||
                                (ru.role !== 'worker' && ru.role !== 'farmer')
                              }
                              className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                            >
                              <Eye className="size-4 mr-1" />
                              <span className="hidden sm:inline">
                                {ru.role === 'worker' || ru.role === 'farmer' ? 'देखें' : 'N/A'}
                              </span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          अभी तक कोई पंजीकरण नहीं हुआ।
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* State Distribution Tab */}
        <TabsContent value="states">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="size-4 text-emerald-500" />
                राज्य वितरण
              </CardTitle>
              <CardDescription>उपयोगकर्ताओं का राज्यवार वितरण</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.topStates.length > 0 ? (
                <div className="space-y-4">
                  {stats.topStates.map((ts) => (
                    <div key={ts.state} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">{ts.state}</span>
                        <span className="text-muted-foreground">{ts.count} उपयोगकर्ता</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 dark:bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${(ts.count / maxStateCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">कोई राज्य डेटा उपलब्ध नहीं।</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skill Categories Tab */}
        <TabsContent value="skills">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Briefcase className="size-4 text-emerald-500" />
                कौशल श्रेणियां
              </CardTitle>
              <CardDescription>सभी कौशल श्रेणियां और उनकी संख्या</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.skillCategories.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {stats.skillCategories.map((sc) => (
                    <div
                      key={sc.category}
                      className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-4 text-center hover:shadow-md transition-shadow"
                    >
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{sc._count}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {categoryHindi[sc.category] || sc.category}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">कोई कौशल श्रेणी उपलब्ध नहीं।</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">त्वरित कार्य</CardTitle>
          <CardDescription>प्रबंधन के लिए त्वरित पहुँच</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-200 dark:border-border dark:text-muted-foreground dark:hover:bg-emerald-900/30 dark:hover:border-emerald-700 dark:hover:text-emerald-400"
            >
              <Users className="size-5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs">मजदूर प्रबंधन</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-200 dark:border-border dark:text-muted-foreground dark:hover:bg-emerald-900/30 dark:hover:border-emerald-700 dark:hover:text-emerald-400"
            >
              <Sprout className="size-5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs">किसान प्रबंधन</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-200 dark:border-border dark:text-muted-foreground dark:hover:bg-emerald-900/30 dark:hover:border-emerald-700 dark:hover:text-emerald-400"
            >
              <MapPin className="size-5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs">स्थान प्रबंधन</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-200 dark:border-border dark:text-muted-foreground dark:hover:bg-emerald-900/30 dark:hover:border-emerald-700 dark:hover:text-emerald-400"
            >
              <Briefcase className="size-5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs">कौशल प्रबंधन</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* --- Admin Email Management (Super Admin Only) --- */}
      {isSuperAdmin && (
        <Card className="border-amber-200 dark:border-amber-800/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="size-5 text-amber-600 dark:text-amber-400" />
              एडमिन ईमेल प्रबंधन
            </CardTitle>
            <CardDescription className="text-xs">
              केवल मुख्य एडमिन ही नए एडमिन ईमेल जोड़ या हटा सकते हैं। नया एडमिन बनाने के लिए पहले ईमेल जोड़ें।
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Add New Email */}
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="नया एडमिन ईमेल दर्ज करें..."
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddAdminEmail()}
                className="flex-1"
              />
              <Button
                onClick={handleAddAdminEmail}
                disabled={addingEmail || !newAdminEmail.trim()}
                className="bg-amber-600 hover:bg-amber-700 dark:hover:bg-amber-500 text-white gap-2"
              >
                {addingEmail ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                जोड़ें
              </Button>
            </div>

            {/* Admin Email List */}
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs">ईमेल</TableHead>
                    <TableHead className="text-xs hidden sm:table-cell">जोड़ा गया द्वारा</TableHead>
                    <TableHead className="text-xs hidden sm:table-cell">तिथि</TableHead>
                    <TableHead className="text-xs">स्टेटस</TableHead>
                    <TableHead className="text-xs text-right">कार्रवाई</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emailLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6">
                        <Loader2 className="size-5 animate-spin mx-auto text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : adminEmails.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-sm text-muted-foreground">
                        कोई एडमिन ईमेल नहीं मिला
                      </TableCell>
                    </TableRow>
                  ) : (
                    adminEmails.map((ae) => (
                      <TableRow key={ae.id}>
                        <TableCell className="text-sm font-medium">
                          <div className="flex items-center gap-2">
                            <Mail className="size-3.5 text-muted-foreground" />
                            {ae.email}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                          {ae.isSuperAdmin ? '—' : ae.addedBy || '—'}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                          {new Date(ae.createdAt).toLocaleDateString('hi-IN')}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={ae.isActive
                              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-0 text-[10px]'
                              : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-0 text-[10px]'
                            }
                          >
                            {ae.isSuperAdmin ? '👑 मुख्य एडमिन' : ae.isActive ? '✅ सक्रिय' : '❌ निष्क्रिय'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {ae.isSuperAdmin ? (
                            <span className="text-[10px] text-muted-foreground">हटाया नहीं जा सकता</span>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveAdminEmail(ae.email)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 h-7 px-2 text-xs"
                            >
                              <X className="size-3.5" />
                              हटाएं
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Info Box */}
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3">
              <p className="text-xs text-amber-700 dark:text-amber-400">
                <strong>📌 जानकारी:</strong> जिस ईमेल को यहां जोड़ा जाएगा, वह ईमेल एडमिन के रूप में रजिस्टर कर सकेगा। मुख्य एडमिन ईमेल ({SUPER_ADMIN_EMAIL}) को हटाया नहीं जा सकता।
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {!isSuperAdmin && (
        <Card className="border-amber-200 dark:border-amber-800/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="size-5" />
              <p className="text-sm font-medium">एडमिन ईमेल प्रबंधन</p>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              यह सुविधा केवल मुख्य एडमिन ({SUPER_ADMIN_EMAIL}) के लिए उपलब्ध है। नए एडमिन ईमेल जोड़ने के लिए मुख्य एडमिन से संपर्क करें।
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

/* ============================================================
   WORKER EDIT PROFILE DIALOG
   ============================================================ */
function WorkerEditProfileDialog({
  open,
  onOpenChange,
  user,
  profile,
  setUser,
  setProfile,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: User
  profile: WorkerProfile
  setUser: (u: User | null) => void
  setProfile: (p: WorkerProfile | FarmerProfile | null) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  /* Basic info state */
  const [profilePhoto, setProfilePhoto] = useState<string | null>(user.profilePhoto)
  const [profileFile, setProfileFile] = useState<File | null>(null)
  const [firstName, setFirstName] = useState(user.firstName)
  const [lastName, setLastName] = useState(user.lastName)
  const [gender, setGender] = useState(user.gender)
  const [age, setAge] = useState(user.age ? String(user.age) : '')
  const [phone, setPhone] = useState(user.phone)

  /* Address state */
  const [states, setStates] = useState<string[]>([])
  const [districts, setDistricts] = useState<string[]>([])
  const [blocks, setBlocks] = useState<string[]>([])
  const [selectedState, setSelectedState] = useState(profile.state)
  const [selectedDistrict, setSelectedDistrict] = useState(profile.district)
  const [selectedBlock, setSelectedBlock] = useState(profile.block || '')
  const [customBlock, setCustomBlock] = useState('')
  const [village, setVillage] = useState(profile.village || '')
  const [wardNo, setWardNo] = useState(profile.wardNo || '')
  const [pincode, setPincode] = useState(profile.pincode || '')

  /* Professional state */
  const [hourlyRate, setHourlyRate] = useState(profile.hourlyRate ? String(profile.hourlyRate) : '')
  const [dailyRate, setDailyRate] = useState(profile.dailyRate ? String(profile.dailyRate) : '')
  const [experience, setExperience] = useState(profile.experience || '')
  const [bio, setBio] = useState(profile.bio || '')

  /* Skills state */
  const [allSkills, setAllSkills] = useState<SkillItem[]>([])
  const [groupedSkills, setGroupedSkills] = useState<GroupedSkills>({})
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    profile.skills?.map((ws) => ws.skill.id) || []
  )

  const [loadingLocations, setLoadingLocations] = useState(true)
  const [loadingSkills, setLoadingSkills] = useState(true)
  const [saving, setSaving] = useState(false)

  /* Fetch locations */
  useEffect(() => {
    if (!open) return
    async function fetchData() {
      setLoadingLocations(true)
      try {
        const res = await fetch('/api/locations?type=states')
        const data = await res.json()
        if (data.success) {
          setStates(data.data || [])
        }
        /* Fetch districts for current state */
        if (selectedState) {
          const dRes = await fetch(`/api/locations?type=districts&state=${encodeURIComponent(selectedState)}`)
          const dData = await dRes.json()
          if (dData.success) setDistricts(dData.data || [])
        }
        /* Fetch blocks for current district */
        if (selectedState && selectedDistrict) {
          const bRes = await fetch(`/api/locations?type=blocks&state=${encodeURIComponent(selectedState)}&district=${encodeURIComponent(selectedDistrict)}`)
          const bData = await bRes.json()
          if (bData.success) setBlocks((bData.data || []).filter((b: string) => !b.startsWith('अन्य')))
        }
      } catch {
        toast.error('स्थान डेटा लोड करने में विफल')
      } finally {
        setLoadingLocations(false)
      }
    }
    fetchData()
  }, [open])

  /* Fetch skills */
  useEffect(() => {
    if (!open) return
    async function fetchSkills() {
      setLoadingSkills(true)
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
  }, [open])

  /* Cascade districts */
  useEffect(() => {
    if (!open || !selectedState) return
    async function fetchDistricts() {
      try {
        const res = await fetch(`/api/locations?type=districts&state=${encodeURIComponent(selectedState)}`)
        const data = await res.json()
        if (data.success) setDistricts(data.data || [])
      } catch {
        /* silent */
      }
      setSelectedDistrict('')
      setSelectedBlock('')
      setBlocks([])
    }
    fetchDistricts()
  }, [selectedState, open])

  /* Cascade blocks */
  useEffect(() => {
    if (!open || !selectedState || !selectedDistrict) return
    async function fetchBlocks() {
      try {
        const res = await fetch(`/api/locations?type=blocks&state=${encodeURIComponent(selectedState)}&district=${encodeURIComponent(selectedDistrict)}`)
        const data = await res.json()
        if (data.success) setBlocks((data.data || []).filter((b: string) => !b.startsWith('अन्य')))
      } catch {
        /* silent */
      }
      setSelectedBlock('')
    }
    fetchBlocks()
  }, [selectedDistrict, selectedState, open])

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('फ़ोटो 5MB से कम होनी चाहिए')
      return
    }
    setProfileFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setProfilePhoto(reader.result as string)
    reader.readAsDataURL(file)
  }

  const toggleSkill = useCallback((skillId: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    )
  }, [])

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      toast.error('कृपया पहला और अंतिम नाम दर्ज करें')
      return
    }
    if (!selectedState || !selectedDistrict) {
      toast.error('कृपया राज्य और ज़िला चुनें')
      return
    }
    if (phone && phone.length !== 10) {
      toast.error('फ़ोन नंबर 10 अंकों का होना चाहिए')
      return
    }
    if (pincode && pincode.length !== 6) {
      toast.error('पिन कोड 6 अंकों का होना चाहिए')
      return
    }

    setSaving(true)
    try {
      let photoUrl = profilePhoto

      /* 1. Upload photo if changed */
      if (profileFile) {
        const formData = new FormData()
        formData.append('file', profileFile)
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadData = await uploadRes.json()
        if (uploadData.success) {
          photoUrl = uploadData.data.url
        }
      }

      /* 2. Update user */
      const userRes = await fetch(`/api/auth/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone || undefined,
          gender: gender || undefined,
          age: age ? parseInt(age) : null,
          profilePhoto: photoUrl || null,
        }),
      })
      const userData = await userRes.json()
      if (!userData.success) {
        toast.error(userData.message || 'उपयोगकर्ता अपडेट विफल')
        return
      }

      /* 3. Update worker */
      const skillsPayload = selectedSkills.map((id) => {
        const skill = allSkills.find((s) => s.id === id)
        return {
          nameHindi: skill?.nameHindi || '',
          nameEnglish: skill?.nameEnglish || '',
          category: skill?.category || '',
        }
      })

      const workerRes = await fetch(`/api/workers/${profile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hourlyRate: hourlyRate ? parseInt(hourlyRate) : 0,
          dailyRate: dailyRate ? parseInt(dailyRate) : 0,
          bio: bio.trim() || null,
          experience: experience.trim() || null,
          state: selectedState,
          district: selectedDistrict,
          block: selectedBlock === 'अन्य (अपना ब्लॉक लिखें)' ? (customBlock.trim() || null) : (selectedBlock || null),
          village: village.trim() || null,
          wardNo: wardNo.trim() || null,
          pincode: pincode || null,
          skills: skillsPayload,
        }),
      })
      const workerData = await workerRes.json()
      if (!workerData.success) {
        toast.error(workerData.message || 'मजदूर प्रोफ़ाइल अपडेट विफल')
        return
      }

      /* 4. Update store */
      if (userData.data) setUser(userData.data)
      if (workerData.data) setProfile(workerData.data)

      toast.success('प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!')
      onOpenChange(false)
    } catch {
      toast.error('कुछ गलत हो गया। कृपया पुनः प्रयास करें।')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-card dark:border-border dark:text-foreground">
        <DialogHeader>
          <DialogTitle className="text-xl text-foreground">प्रोफ़ाइल संपादित करें</DialogTitle>
          <DialogDescription>अपनी व्यक्तिगत और पेशेवर जानकारी अपडेट करें</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="basic" className="mt-2">
          <TabsList className="grid w-full grid-cols-2 dark:bg-muted dark:border-border">
            <TabsTrigger value="basic" className="dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">बुनियादी जानकारी</TabsTrigger>
            <TabsTrigger value="professional" className="dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">पेशेवर विवरण</TabsTrigger>
          </TabsList>

          {/* Tab 1 - Basic Info */}
          <TabsContent value="basic" className="space-y-5 mt-4">
            {/* Photo */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="relative w-24 h-24 rounded-full border-2 border-dashed border-emerald-300 flex items-center justify-center cursor-pointer hover:border-emerald-500 transition-colors overflow-hidden bg-emerald-50 dark:bg-emerald-900/30"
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
                    <span className="text-xs">फ़ोटो अपलोड करें</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>
              {profilePhoto && profileFile && (
                <button
                  type="button"
                  onClick={() => { setProfilePhoto(user.profilePhoto); setProfileFile(null) }}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                >
                  <X className="size-3" /> फ़ोटो हटाएं
                </button>
              )}
            </div>

            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>पहला नाम *</Label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="पहला नाम" />
              </div>
              <div className="space-y-2">
                <Label>अंतिम नाम *</Label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="अंतिम नाम" />
              </div>
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <Label>लिंग</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="लिंग चुनें" />
                </SelectTrigger>
                <SelectContent>
                  {genderOptions.map((g) => (
                    <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Age */}
            <div className="space-y-2">
              <Label>उम्र</Label>
              <Input type="number" min={18} max={70} value={age} onChange={(e) => setAge(e.target.value)} placeholder="उम्र" />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label>फ़ोन नंबर</Label>
              <div className="flex items-center">
                <div className="flex items-center h-9 px-3 bg-gray-100 dark:bg-muted border border-r-0 border-gray-300 dark:border-border rounded-l-md text-sm text-muted-foreground">
                  +91
                </div>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10 अंकों का नंबर"
                  className="rounded-l-none"
                  maxLength={10}
                />
              </div>
            </div>

            <Separator />

            {/* Address - Cascading Selects */}
            <div className="space-y-2">
              <Label>राज्य *</Label>
              {loadingLocations ? (
                <Skeleton className="h-9 w-full dark:bg-muted" />
              ) : (
                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="राज्य चुनें" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>ज़िला *</Label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedState ? 'ज़िला चुनें' : 'पहले राज्य चुनें'} />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((dist) => (
                    <SelectItem key={dist} value={dist}>{dist}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>ब्लॉक</Label>
              <Select value={selectedBlock} onValueChange={(v) => { setSelectedBlock(v); if (v !== 'अन्य (अपना ब्लॉक लिखें)') setCustomBlock('') }} disabled={!selectedDistrict}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedDistrict ? 'ब्लॉक चुनें' : 'पहले ज़िला चुनें'} />
                </SelectTrigger>
                <SelectContent>
                  <ScrollArea className="max-h-60">
                    <SelectItem value="अन्य (अपना ब्लॉक लिखें)">अन्य (अपना ब्लॉक लिखें)</SelectItem>
                    {blocks.map((block) => (
                      <SelectItem key={block} value={block}>{block}</SelectItem>
                    ))}
                  </ScrollArea>
                </SelectContent>
              </Select>
              {selectedBlock === 'अन्य (अपना ब्लॉक लिखें)' && (
                <Input placeholder="अपने ब्लॉक का नाम लिखें" value={customBlock} onChange={(e) => setCustomBlock(e.target.value)} className="mt-1" />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>गाँव</Label>
                <Input value={village} onChange={(e) => setVillage(e.target.value)} placeholder="गाँव का नाम" />
              </div>
              <div className="space-y-2">
                <Label>वार्ड नंबर</Label>
                <Input value={wardNo} onChange={(e) => setWardNo(e.target.value)} placeholder="वार्ड नंबर" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>पिन कोड</Label>
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6 अंकों का पिन कोड"
                maxLength={6}
              />
            </div>
          </TabsContent>

          {/* Tab 2 - Professional */}
          <TabsContent value="professional" className="space-y-5 mt-4">
            {/* Rates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>घंटेवार दर (₹)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                  <Input
                    type="number"
                    placeholder="0"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="pl-7"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>दैनिक दर (₹)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                  <Input
                    type="number"
                    placeholder="0"
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    className="pl-7"
                  />
                </div>
              </div>
            </div>

            {/* Experience */}
            <div className="space-y-2">
              <Label>अनुभव</Label>
              <Textarea
                placeholder="अपने कार्य अनुभव का वर्णन करें..."
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                rows={3}
              />
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label>परिचय</Label>
              <Textarea
                placeholder="अपने बारे में बताएं..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
              />
            </div>

            {/* Skills Multi-Select */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>कौशल</Label>
                <Badge variant="secondary" className="text-xs">
                  {selectedSkills.length} चुने गए
                </Badge>
              </div>

              {loadingSkills ? (
                <div className="space-y-2">
                  <Skeleton className="h-9 w-full dark:bg-muted" />
                  <Skeleton className="h-9 w-full dark:bg-muted" />
                  <Skeleton className="h-9 w-full dark:bg-muted" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    {Object.entries(groupedSkills).map(([category, skills]) => (
                      <Popover key={category}>
                        <PopoverTrigger asChild>
                          <Select
                            value=""
                            onValueChange={(val) => {
                              if (val && !selectedSkills.includes(val)) {
                                setSelectedSkills((prev) => [...prev, val])
                              }
                            }}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder={categoryHindi[category] || `${category} - कौशल चुनें`} />
                            </SelectTrigger>
                            <SelectContent>
                              {skills.map((skill) => {
                                const isSelected = selectedSkills.includes(skill.id)
                                return (
                                  <SelectItem
                                    key={skill.id}
                                    value={skill.id}
                                    className={isSelected ? 'bg-emerald-50 font-semibold' : ''}
                                    onSelect={() => toggleSkill(skill.id)}
                                  >
                                    <div className="flex items-center gap-2">
                                      {isSelected && <Check className="size-3.5 text-emerald-600 shrink-0" />}
                                      <span>{skill.nameHindi}</span>
                                      <span className="text-gray-400 text-[11px]">({skill.nameEnglish})</span>
                                    </div>
                                  </SelectItem>
                                )
                              })}
                            </SelectContent>
                          </Select>
                        </PopoverTrigger>
                      </Popover>
                    ))}
                  </div>

                  {/* Selected Skills as Removable Badges */}
                  {selectedSkills.length > 0 && (
                    <div className="mt-2">
                      <div className="text-xs text-muted-foreground mb-2 font-medium">चुने गए कौशल:</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedSkills.map((id) => {
                          const skill = allSkills.find((s) => s.id === id)
                          if (!skill) return <span key={id} />
                          return (
                            <Badge
                              key={id}
                              variant="outline"
                              className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors gap-1 pr-1 py-1 text-xs font-medium cursor-pointer"
                              onClick={() => toggleSkill(id)}
                            >
                              {skill.nameHindi}
                              <X className="size-3 opacity-60" />
                            </Badge>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex justify-end gap-3 pt-4 border-t dark:border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="dark:border-border dark:text-muted-foreground">
            रद्द करें
          </Button>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {saving ? 'सहेज रहे हैं...' : 'सहेजें'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/* ============================================================
   FARMER EDIT PROFILE DIALOG
   ============================================================ */
function FarmerEditProfileDialog({
  open,
  onOpenChange,
  user,
  profile,
  setUser,
  setProfile,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: User
  profile: FarmerProfile
  setUser: (u: User | null) => void
  setProfile: (p: WorkerProfile | FarmerProfile | null) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  /* Basic info state */
  const [profilePhoto, setProfilePhoto] = useState<string | null>(user.profilePhoto)
  const [profileFile, setProfileFile] = useState<File | null>(null)
  const [firstName, setFirstName] = useState(user.firstName)
  const [lastName, setLastName] = useState(user.lastName)
  const [gender, setGender] = useState(user.gender)
  const [age, setAge] = useState(user.age ? String(user.age) : '')
  const [phone, setPhone] = useState(user.phone)

  /* Address state */
  const [states, setStates] = useState<string[]>([])
  const [districts, setDistricts] = useState<string[]>([])
  const [blocks, setBlocks] = useState<string[]>([])
  const [selectedState, setSelectedState] = useState(profile.state)
  const [selectedDistrict, setSelectedDistrict] = useState(profile.district)
  const [selectedBlock, setSelectedBlock] = useState(profile.block || '')
  const [customBlock, setCustomBlock] = useState('')
  const [village, setVillage] = useState(profile.village || '')
  const [wardNo, setWardNo] = useState(profile.wardNo || '')
  const [pincode, setPincode] = useState(profile.pincode || '')

  /* Farm state */
  const [farmName, setFarmName] = useState(profile.farmName || '')
  const [farmType, setFarmType] = useState(profile.farmType || '')

  const [loadingLocations, setLoadingLocations] = useState(true)
  const [saving, setSaving] = useState(false)

  /* Fetch locations */
  useEffect(() => {
    if (!open) return
    async function fetchData() {
      setLoadingLocations(true)
      try {
        const res = await fetch('/api/locations?type=states')
        const data = await res.json()
        if (data.success) setStates(data.data || [])
        if (selectedState) {
          const dRes = await fetch(`/api/locations?type=districts&state=${encodeURIComponent(selectedState)}`)
          const dData = await dRes.json()
          if (dData.success) setDistricts(dData.data || [])
        }
        if (selectedState && selectedDistrict) {
          const bRes = await fetch(`/api/locations?type=blocks&state=${encodeURIComponent(selectedState)}&district=${encodeURIComponent(selectedDistrict)}`)
          const bData = await bRes.json()
          if (bData.success) setBlocks((bData.data || []).filter((b: string) => !b.startsWith('अन्य')))
        }
      } catch {
        toast.error('स्थान डेटा लोड करने में विफल')
      } finally {
        setLoadingLocations(false)
      }
    }
    fetchData()
  }, [open])

  /* Cascade districts */
  useEffect(() => {
    if (!open || !selectedState) return
    async function fetchDistricts() {
      try {
        const res = await fetch(`/api/locations?type=districts&state=${encodeURIComponent(selectedState)}`)
        const data = await res.json()
        if (data.success) setDistricts(data.data || [])
      } catch {
        /* silent */
      }
      setSelectedDistrict('')
      setSelectedBlock('')
      setBlocks([])
    }
    fetchDistricts()
  }, [selectedState, open])

  /* Cascade blocks */
  useEffect(() => {
    if (!open || !selectedState || !selectedDistrict) return
    async function fetchBlocks() {
      try {
        const res = await fetch(`/api/locations?type=blocks&state=${encodeURIComponent(selectedState)}&district=${encodeURIComponent(selectedDistrict)}`)
        const data = await res.json()
        if (data.success) setBlocks((data.data || []).filter((b: string) => !b.startsWith('अन्य')))
      } catch {
        /* silent */
      }
      setSelectedBlock('')
    }
    fetchBlocks()
  }, [selectedDistrict, selectedState, open])

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('फ़ोटो 5MB से कम होनी चाहिए')
      return
    }
    setProfileFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setProfilePhoto(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      toast.error('कृपया पहला और अंतिम नाम दर्ज करें')
      return
    }
    if (!selectedState || !selectedDistrict) {
      toast.error('कृपया राज्य और ज़िला चुनें')
      return
    }
    if (phone && phone.length !== 10) {
      toast.error('फ़ोन नंबर 10 अंकों का होना चाहिए')
      return
    }
    if (pincode && pincode.length !== 6) {
      toast.error('पिन कोड 6 अंकों का होना चाहिए')
      return
    }

    setSaving(true)
    try {
      let photoUrl = profilePhoto

      /* 1. Upload photo if changed */
      if (profileFile) {
        const formData = new FormData()
        formData.append('file', profileFile)
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadData = await uploadRes.json()
        if (uploadData.success) {
          photoUrl = uploadData.data.url
        }
      }

      /* 2. Update user */
      const userRes = await fetch(`/api/auth/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone || undefined,
          gender: gender || undefined,
          age: age ? parseInt(age) : null,
          profilePhoto: photoUrl || null,
        }),
      })
      const userData = await userRes.json()
      if (!userData.success) {
        toast.error(userData.message || 'उपयोगकर्ता अपडेट विफल')
        return
      }

      /* 3. Update farmer */
      const farmerRes = await fetch(`/api/farmers/${profile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmName: farmName.trim() || null,
          farmType: farmType || null,
          state: selectedState,
          district: selectedDistrict,
          block: selectedBlock === 'अन्य (अपना ब्लॉक लिखें)' ? (customBlock.trim() || null) : (selectedBlock || null),
          village: village.trim() || null,
          wardNo: wardNo.trim() || null,
          pincode: pincode || null,
        }),
      })
      const farmerData = await farmerRes.json()
      if (!farmerData.success) {
        toast.error(farmerData.message || 'किसान प्रोफ़ाइल अपडेट विफल')
        return
      }

      /* 4. Update store */
      if (userData.data) setUser(userData.data)
      if (farmerData.data) setProfile(farmerData.data)

      toast.success('प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!')
      onOpenChange(false)
    } catch {
      toast.error('कुछ गलत हो गया। कृपया पुनः प्रयास करें।')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-card dark:border-border dark:text-foreground">
        <DialogHeader>
          <DialogTitle className="text-xl text-foreground">प्रोफ़ाइल संपादित करें</DialogTitle>
          <DialogDescription>अपनी व्यक्तिगत और खेत की जानकारी अपडेट करें</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="basic" className="mt-2">
          <TabsList className="grid w-full grid-cols-2 dark:bg-muted dark:border-border">
            <TabsTrigger value="basic" className="dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">बुनियादी जानकारी</TabsTrigger>
            <TabsTrigger value="farm" className="dark:text-muted-foreground dark:hover:text-foreground dark:data-[state=active]:bg-background dark:data-[state=active]:text-foreground">खेत का विवरण</TabsTrigger>
          </TabsList>

          {/* Tab 1 - Basic Info */}
          <TabsContent value="basic" className="space-y-5 mt-4">
            {/* Photo */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="relative w-24 h-24 rounded-full border-2 border-dashed border-emerald-300 flex items-center justify-center cursor-pointer hover:border-emerald-500 transition-colors overflow-hidden bg-emerald-50 dark:bg-emerald-900/30"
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
                    <span className="text-xs">फ़ोटो अपलोड करें</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>
              {profilePhoto && profileFile && (
                <button
                  type="button"
                  onClick={() => { setProfilePhoto(user.profilePhoto); setProfileFile(null) }}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                >
                  <X className="size-3" /> फ़ोटो हटाएं
                </button>
              )}
            </div>

            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>पहला नाम *</Label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="पहला नाम" />
              </div>
              <div className="space-y-2">
                <Label>अंतिम नाम *</Label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="अंतिम नाम" />
              </div>
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <Label>लिंग</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="लिंग चुनें" />
                </SelectTrigger>
                <SelectContent>
                  {genderOptions.map((g) => (
                    <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Age */}
            <div className="space-y-2">
              <Label>उम्र</Label>
              <Input type="number" min={18} max={70} value={age} onChange={(e) => setAge(e.target.value)} placeholder="उम्र" />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label>फ़ोन नंबर</Label>
              <div className="flex items-center">
                <div className="flex items-center h-9 px-3 bg-gray-100 dark:bg-muted border border-r-0 border-gray-300 dark:border-border rounded-l-md text-sm text-muted-foreground">
                  +91
                </div>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10 अंकों का नंबर"
                  className="rounded-l-none"
                  maxLength={10}
                />
              </div>
            </div>

            <Separator />

            {/* Address */}
            <div className="space-y-2">
              <Label>राज्य *</Label>
              {loadingLocations ? (
                <Skeleton className="h-9 w-full dark:bg-muted" />
              ) : (
                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="राज्य चुनें" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>ज़िला *</Label>
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedState ? 'ज़िला चुनें' : 'पहले राज्य चुनें'} />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((dist) => (
                    <SelectItem key={dist} value={dist}>{dist}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>ब्लॉक</Label>
              <Select value={selectedBlock} onValueChange={(v) => { setSelectedBlock(v); if (v !== 'अन्य (अपना ब्लॉक लिखें)') setCustomBlock('') }} disabled={!selectedDistrict}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedDistrict ? 'ब्लॉक चुनें' : 'पहले ज़िला चुनें'} />
                </SelectTrigger>
                <SelectContent>
                  <ScrollArea className="max-h-60">
                    <SelectItem value="अन्य (अपना ब्लॉक लिखें)">अन्य (अपना ब्लॉक लिखें)</SelectItem>
                    {blocks.map((block) => (
                      <SelectItem key={block} value={block}>{block}</SelectItem>
                    ))}
                  </ScrollArea>
                </SelectContent>
              </Select>
              {selectedBlock === 'अन्य (अपना ब्लॉक लिखें)' && (
                <Input placeholder="अपने ब्लॉक का नाम लिखें" value={customBlock} onChange={(e) => setCustomBlock(e.target.value)} className="mt-1" />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>गाँव</Label>
                <Input value={village} onChange={(e) => setVillage(e.target.value)} placeholder="गाँव का नाम" />
              </div>
              <div className="space-y-2">
                <Label>वार्ड नंबर</Label>
                <Input value={wardNo} onChange={(e) => setWardNo(e.target.value)} placeholder="वार्ड नंबर" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>पिन कोड</Label>
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6 अंकों का पिन कोड"
                maxLength={6}
              />
            </div>
          </TabsContent>

          {/* Tab 2 - Farm Details */}
          <TabsContent value="farm" className="space-y-5 mt-4">
            <div className="space-y-2">
              <Label>खेत का नाम</Label>
              <Input
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="अपने खेत का नाम दर्ज करें"
              />
            </div>

            <div className="space-y-2">
              <Label>खेत का प्रकार</Label>
              <Select value={farmType} onValueChange={setFarmType}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="खेत का प्रकार चुनें" />
                </SelectTrigger>
                <SelectContent>
                  {farmTypeOptions.map((ft) => (
                    <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Read-only location summary */}
            <div className="bg-gray-50 dark:bg-muted rounded-lg p-4">
              <h4 className="text-sm font-medium text-foreground mb-2">वर्तमान स्थान</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">गाँव:</span>{' '}
                  <span className="font-medium">{village || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">वार्ड:</span>{' '}
                  <span className="font-medium">{wardNo || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">ब्लॉक:</span>{' '}
                  <span className="font-medium">{selectedBlock || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">ज़िला:</span>{' '}
                  <span className="font-medium">{selectedDistrict || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">राज्य:</span>{' '}
                  <span className="font-medium">{selectedState || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">पिन कोड:</span>{' '}
                  <span className="font-medium">{pincode || '—'}</span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex justify-end gap-3 pt-4 border-t dark:border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="dark:border-border dark:text-muted-foreground">
            रद्द करें
          </Button>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 dark:hover:bg-emerald-500 text-white gap-2"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {saving ? 'सहेज रहे हैं...' : 'सहेजें'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
