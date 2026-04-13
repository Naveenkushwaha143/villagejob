'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  MapPin,
  Phone,
  MessageCircle,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  X,
  Users,
  Sprout,
  Map,
  HardHat,
  Hammer,
  IndianRupee,
  ShieldCheck,
  Tractor,
  Wrench,
  Zap,
  ArrowRight,
  Star,
  Award,
  TrendingUp,
  Calendar,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

import { useAuthStore } from '@/store/auth-store'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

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
  profilePhoto: string | null
  isActive: boolean
}

interface Worker {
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

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface SkillData {
  id: string
  nameHindi: string
  nameEnglish: string
  category: string
}

interface FilterState {
  state: string
  district: string
  block: string
  village: string
  wardNo: string
  skill: string
  gender: string
  minRate: string
  maxRate: string
  availableOnly: boolean
}

type AnimationMode = 'off' | 'smooth' | 'dynamic'
const ANIMATION_MODE_KEY = 'gr-animation-mode'

interface FarmerUser {
  id: string
  firstName: string
  lastName: string
  gender: string
  age: number | null
  phone?: string
  profilePhoto: string | null
  isActive: boolean
}

interface FarmerListItem {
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

interface HomeViewProps {
  onViewProfile: (workerId: string) => void
  onLoginRequired: () => void
  onViewFarmerProfile?: (farmerId: string) => void
  selectedSearchType?: 'worker' | 'farmer'
}

// ─── Constants ────────────────────────────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  farming: 'कृषि / Agriculture',
  construction: 'निर्माण / Construction',
  labor: 'मजदूरी / Labor',
  daily_needs: 'रोज़ की ज़रूरत / Daily Needs',
  driving: 'चालक / Driving',
  artisan: 'कारीगर / Artisan',
  technology: 'तकनीक / Technology',
  service: 'सेवा / Service',
  general: 'सामान्य / General',
}

const genderOptions = [
  { value: '', label: 'सभी लिंग' },
  { value: 'male', label: 'पुरुष' },
  { value: 'female', label: 'महिला' },
  { value: 'other', label: 'अन्य' },
]

// ─── Animation Variants ──────────────────────────────────────────────────────

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.3, ease: 'easeOut' as const },
  }),
}

const sectorTracks = [
  { key: 'construction', label: 'निर्माण कार्य', icon: Hammer, top: '18%', duration: 24, delay: 0 },
  { key: 'farming', label: 'खेती कार्य', icon: Tractor, top: '30%', duration: 20, delay: 2 },
  { key: 'labor', label: 'मजदूरी कार्य', icon: HardHat, top: '42%', duration: 22, delay: 1 },
  { key: 'service', label: 'सेवा कार्य', icon: Wrench, top: '54%', duration: 26, delay: 3 },
]

// ─── Component ───────────────────────────────────────────────────────────────

export default function HomeView({ onViewProfile, onLoginRequired, onViewFarmerProfile, selectedSearchType = 'worker' }: HomeViewProps) {
  const isMobile = useIsMobile()
  const prefersReducedMotion = useReducedMotion()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [animationMode, setAnimationMode] = useState<AnimationMode>('smooth')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ANIMATION_MODE_KEY)
      if (saved === 'off' || saved === 'smooth' || saved === 'dynamic') {
        setAnimationMode(saved)
        return
      }
    } catch {
      // ignore storage access failures
    }

    setAnimationMode(prefersReducedMotion ? 'off' : 'smooth')
  }, [prefersReducedMotion])

  useEffect(() => {
    if (prefersReducedMotion) setAnimationMode('off')
  }, [prefersReducedMotion])

  useEffect(() => {
    try {
      window.localStorage.setItem(ANIMATION_MODE_KEY, animationMode)
    } catch {
      // ignore storage write failures
    }
  }, [animationMode])

  const animationModeFactor = animationMode === 'dynamic' ? 0.85 : animationMode === 'smooth' ? 1.1 : 1.6
  const sectorTrackSpeed = (isMobile ? 1.2 : 1) * animationModeFactor
  const enableAnimatedTracks = !prefersReducedMotion && animationMode !== 'off'
  const cardHoverMotion = animationMode === 'dynamic'
    ? { y: -9, scale: 1.02, rotateX: 3, rotateY: -3 }
    : { y: -6, scale: 1.015, rotateX: 2, rotateY: -2 }

  // Search type toggle
  const [searchType, setSearchType] = useState<'worker' | 'farmer'>('worker')

  // Data states
  const [workers, setWorkers] = useState<Worker[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 12, total: 0, totalPages: 0 })
  const [farmers, setFarmers] = useState<FarmerListItem[]>([])
  const [farmerPagination, setFarmerPagination] = useState<Pagination>({ page: 1, limit: 12, total: 0, totalPages: 0 })
  const [stats, setStats] = useState<{ totalWorkers: number; totalFarmers: number; statesCovered: number } | null>(null)

  // Filter states
  const [filters, setFilters] = useState<FilterState>({
    state: '',
    district: '',
    block: '',
    village: '',
    wardNo: '',
    skill: '',
    gender: '',
    minRate: '',
    maxRate: '',
    availableOnly: false,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // UI states
  const [loading, setLoading] = useState(true)
  const [loadingStats, setLoadingStats] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  // Location dropdown options
  const [states, setStates] = useState<string[]>([])
  const [districts, setDistricts] = useState<string[]>([])
  const [blocks, setBlocks] = useState<string[]>([])

  // Skills
  const [skillsData, setSkillsData] = useState<SkillData[]>([])
  const [skillsGrouped, setSkillsGrouped] = useState<Record<string, SkillData[]>>({})

  useEffect(() => {
    setSearchType(selectedSearchType)
    setHasSearched(true)
    setCurrentPage(1)
  }, [selectedSearchType])

  // ─── Fetch Stats ──────────────────────────────────────────────────────────

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoadingStats(true)
        const res = await fetch('/api/stats')
        const json = await res.json()
        if (json.success) {
          setStats(json.data)
        }
      } catch {
        // silently ignore
      } finally {
        setLoadingStats(false)
      }
    }
    fetchStats()
  }, [])

  // ─── Fetch Locations ─────────────────────────────────────────────────────

  useEffect(() => {
    async function fetchStates() {
      try {
        const res = await fetch('/api/locations?type=states')
        const json = await res.json()
        if (json.success) setStates(json.data)
      } catch {
        // ignore
      }
    }
    fetchStates()
  }, [])

  useEffect(() => {
    if (!filters.state) {
      setDistricts([])
      return
    }
    async function fetchDistricts() {
      try {
        const res = await fetch(`/api/locations?type=districts&state=${encodeURIComponent(filters.state)}`)
        const json = await res.json()
        if (json.success) setDistricts(json.data)
        else setDistricts([])
      } catch {
        setDistricts([])
      }
    }
    fetchDistricts()
  }, [filters.state])

  useEffect(() => {
    if (!filters.state || !filters.district) {
      setBlocks([])
      return
    }
    async function fetchBlocks() {
      try {
        const res = await fetch(`/api/locations?type=blocks&state=${encodeURIComponent(filters.state)}&district=${encodeURIComponent(filters.district)}`)
        const json = await res.json()
        if (json.success) setBlocks((json.data || []).filter((b: string) => !b.startsWith('अन्य')))
        else setBlocks([])
      } catch {
        setBlocks([])
      }
    }
    fetchBlocks()
  }, [filters.state, filters.district])

  // ─── Fetch Skills ────────────────────────────────────────────────────────

  useEffect(() => {
    async function fetchSkills() {
      try {
        const res = await fetch('/api/skills')
        const json = await res.json()
        if (json.success || json.skills) {
          setSkillsData(json.skills || [])
          setSkillsGrouped(json.grouped || {})
        }
      } catch {
        // ignore
      }
    }
    fetchSkills()
  }, [])

  // ─── Fetch Workers ───────────────────────────────────────────────────────

  const fetchWorkers = useCallback(async (page: number) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('limit', '12')

      if (filters.state) params.set('state', filters.state)
      if (filters.district) params.set('district', filters.district)
      if (filters.block) params.set('block', filters.block)
      if (filters.village) params.set('village', filters.village)
      if (filters.wardNo) params.set('wardNo', filters.wardNo)
      if (filters.skill) params.set('skill', filters.skill)
      if (filters.gender) params.set('gender', filters.gender)
      if (filters.minRate) params.set('minRate', filters.minRate)
      if (filters.maxRate) params.set('maxRate', filters.maxRate)
      if (filters.availableOnly) params.set('available', 'true')
      if (searchQuery.trim()) params.set('search', searchQuery.trim())

      const res = await fetch(`/api/workers?${params.toString()}`)
      const json = await res.json()

      if (json.success) {
        setWorkers(json.data || [])
        setPagination(json.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 })
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [filters, searchQuery])

  // ─── Fetch Farmers ───────────────────────────────────────────────────────

  const fetchFarmers = useCallback(async (page: number) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('limit', '12')
      if (filters.state) params.set('state', filters.state)
      if (filters.district) params.set('district', filters.district)
      if (filters.block) params.set('block', filters.block)
      if (filters.village) params.set('village', filters.village)
      if (filters.wardNo) params.set('wardNo', filters.wardNo)
      if (searchQuery.trim()) params.set('search', searchQuery.trim())
      const res = await fetch(`/api/farmers?${params.toString()}`)
      const json = await res.json()
      if (json.success) {
        setFarmers(json.data || [])
        setFarmerPagination(json.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 })
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [filters, searchQuery])

  // Auto-fetch when searchType changes
  useEffect(() => {
    setCurrentPage(1)
    if (searchType === 'farmer') {
      fetchFarmers(1)
    } else {
      fetchWorkers(1)
    }
  }, [searchType, fetchFarmers, fetchWorkers])

  useEffect(() => {
    if (searchType === 'worker') {
      fetchWorkers(currentPage)
    }
  }, [fetchWorkers, currentPage, searchType])

  // Farmer pagination
  useEffect(() => {
    if (searchType === 'farmer' && currentPage > 1) {
      fetchFarmers(currentPage)
    }
  }, [currentPage, fetchFarmers, searchType])

  // ─── Handlers ────────────────────────────────────────────────────────────

  const scrollToWorkers = () => {
    setTimeout(() => {
      document.getElementById('workers-section')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const handleSearch = () => {
    setCurrentPage(1)
    setHasSearched(true)
    if (searchType === 'farmer') {
      fetchFarmers(1)
    } else {
      fetchWorkers(1)
    }
  }

  // FIX 1: __all means "no filter" - convert to empty string
  const handleFilterChange = (key: keyof FilterState, value: string | boolean) => {
    if (typeof value === 'string' && value === '__all') {
      value = ''
    }
    const updated = { ...filters, [key]: value }
    // Cascade clear
    if (key === 'state') {
      updated.district = ''
      updated.block = ''
      updated.village = ''
      updated.wardNo = ''
    }
    if (key === 'district') {
      updated.block = ''
      updated.village = ''
      updated.wardNo = ''
    }
    if (key === 'block') {
      updated.village = ''
      updated.wardNo = ''
    }
    setFilters(updated)
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setFilters({
      state: '',
      district: '',
      block: '',
      village: '',
      wardNo: '',
      skill: '',
      gender: '',
      minRate: '',
      maxRate: '',
      availableOnly: false,
    })
    setSearchQuery('')
    setCurrentPage(1)
    setSheetOpen(false)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeFilterCount = [
    filters.state,
    filters.district,
    filters.block,
    filters.village,
    filters.wardNo,
    filters.skill,
    filters.gender,
    filters.minRate,
    filters.maxRate,
    filters.availableOnly,
  ].filter(Boolean).length

  // ─── Render Helpers ──────────────────────────────────────────────────────

  function getInitials(firstName: string, lastName: string) {
    return `${(firstName?.[0] || '').toUpperCase()}${(lastName?.[0] || '').toUpperCase()}`
  }

  function formatLocation(w: Worker) {
    const parts = [w.village, w.block, w.district, w.state].filter(Boolean)
    return parts.join(', ')
  }

  function formatFarmerLocation(f: FarmerListItem) {
    const parts = [f.village, f.block, f.district, f.state].filter(Boolean)
    return parts.join(', ')
  }

  function removeFilterBadge(key: keyof FilterState) {
    if (key === 'availableOnly') {
      handleFilterChange('availableOnly', false)
    } else if (key === 'state') {
      handleFilterChange('state', '')
    } else {
      handleFilterChange(key, '')
    }
  }

  function genderLabel(g: string) {
    if (g === 'male') return 'पुरुष'
    if (g === 'female') return 'महिला'
    return g ? 'अन्य' : ''
  }

  // ─── Filter Panel Content ────────────────────────────────────────────────

  const filterPanelContent = (
    <div className="flex flex-col gap-4 py-2">
      {/* State */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground">राज्य चुनें</Label>
        <Select
          value={filters.state || '__all'}
          onValueChange={(v) => handleFilterChange('state', v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="राज्य चुनें" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">सभी राज्य</SelectItem>
            {states.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* District */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground">ज़िला चुनें</Label>
        <Select
          value={filters.district || '__all'}
          onValueChange={(v) => handleFilterChange('district', v)}
          disabled={!filters.state || districts.length === 0}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={filters.state ? 'ज़िला चुनें' : 'पहले राज्य चुनें'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">सभी ज़िले</SelectItem>
            {districts.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Block */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground">ब्लॉक चुनें</Label>
        <Select
          value={filters.block || '__all'}
          onValueChange={(v) => handleFilterChange('block', v)}
          disabled={!filters.district || blocks.length === 0}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={filters.district ? 'ब्लॉक चुनें' : 'पहले ज़िला चुनें'} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">सभी ब्लॉक</SelectItem>
            {blocks.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Skill */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground">कौशल चुनें</Label>
        <Select
          value={filters.skill || '__all'}
          onValueChange={(v) => handleFilterChange('skill', v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="कौशल चुनें" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">सभी कौशल</SelectItem>
            {Object.entries(skillsGrouped).map(([category, skills]) => (
              <SelectGroup key={category}>
                <SelectLabel>{categoryLabels[category] || category}</SelectLabel>
                {skills.map((sk) => (
                  <SelectItem key={sk.id} value={sk.nameEnglish}>
                    {sk.nameHindi}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Gender */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground">लिंग चुनें</Label>
        <Select
          value={filters.gender || '__all'}
          onValueChange={(v) => handleFilterChange('gender', v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="सभी लिंग" />
          </SelectTrigger>
          <SelectContent>
            {genderOptions.map((g) => (
              <SelectItem key={g.value || '__all'} value={g.value || '__all'}>
                {g.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Rate Range */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-medium text-muted-foreground">दर सीमा (₹/दिन)</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="न्यूनतम ₹"
            value={filters.minRate}
            onChange={(e) => handleFilterChange('minRate', e.target.value)}
            className="flex-1"
          />
          <span className="text-muted-foreground text-sm">-</span>
          <Input
            type="number"
            placeholder="अधिकतम ₹"
            value={filters.maxRate}
            onChange={(e) => handleFilterChange('maxRate', e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      {/* Available Only */}
      <div className="flex items-center justify-between">
        <Label htmlFor="available-toggle" className="text-sm font-medium dark:text-foreground">
          सिर्फ़ खाली मजदूर
        </Label>
        <Switch
          id="available-toggle"
          checked={filters.availableOnly}
          onCheckedChange={(checked) => handleFilterChange('availableOnly', checked)}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <Button
          onClick={() => {
            setSheetOpen(false)
            setHasSearched(true)
          }}
          className="flex-1 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white"
        >
          फ़िल्टर लगाएं
        </Button>
        <Button variant="outline" onClick={clearFilters} className="flex-1">
          फ़िल्टर हटाएं
        </Button>
      </div>
    </div>
  )

  // ─── Pagination Range ────────────────────────────────────────────────────

  function getPageNumbers(): (number | '...')[] {
    const pages: (number | '...')[] = []
    const activePagination = searchType === 'worker' ? pagination : farmerPagination
    const { page, totalPages } = activePagination
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (page > 3) pages.push('...')
      const start = Math.max(2, page - 1)
      const end = Math.min(totalPages - 1, page + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (page < totalPages - 2) pages.push('...')
      pages.push(totalPages)
    }
    return pages
  }

  // ─── Worker Card Skeleton ────────────────────────────────────────────────

  const WorkerCardSkeleton = () => (
    <div className="rounded-2xl p-0.5 bg-linear-to-br from-emerald-500 to-teal-600 dark:from-emerald-900 dark:to-teal-900 aspect-square overflow-hidden">
      <div className="bg-white/15 dark:bg-white/10 backdrop-blur-md rounded-[18px] border border-white/20 p-3 sm:p-4 h-full flex flex-col items-center justify-center text-center">
        <Skeleton className="h-14 w-14 rounded-full shrink-0 bg-white/20 mx-auto" />
        <div className="mt-2.5 w-full space-y-1.5">
          <Skeleton className="h-4 w-3/4 mx-auto bg-white/20" />
          <Skeleton className="h-3 w-1/2 mx-auto bg-white/10" />
        </div>
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <Skeleton className="h-5 w-20 rounded-full bg-white/15" />
          <Skeleton className="h-5 w-14 rounded-full bg-white/15" />
        </div>
        <div className="mt-2 flex gap-1.5 flex-wrap justify-center">
          <Skeleton className="h-5 w-14 rounded-full bg-white/10" />
          <Skeleton className="h-5 w-16 rounded-full bg-white/10" />
        </div>
        <div className="mt-auto pt-3 border-t border-white/10 w-full flex flex-col items-center gap-2">
          <Skeleton className="h-3 w-24 bg-white/10" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-7 w-24 rounded-full bg-white/20" />
            <Skeleton className="h-7 w-7 rounded-full bg-white/10" />
            <Skeleton className="h-7 w-7 rounded-full bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  )

  // ─── Worker Card ─────────────────────────────────────────────────────────

  const WorkerCard = ({ worker, index }: { worker: Worker; index: number }) => {
    const visibleSkills = worker.skills.slice(0, 2)
    const moreCount = worker.skills.length - 2

    return (
      <motion.div
        custom={index}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        whileHover={prefersReducedMotion || animationMode === 'off' ? undefined : cardHoverMotion}
        transition={prefersReducedMotion ? undefined : { type: 'spring', stiffness: 260, damping: 20 }}
        style={prefersReducedMotion ? undefined : { transformStyle: 'preserve-3d' }}
        role="button"
        tabIndex={0}
        onClick={() => onViewProfile(worker.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onViewProfile(worker.id)
          }
        }}
      >
        {/* Outer wrapper with gradient border */}
        <div className="rounded-2xl p-0.5 bg-linear-to-br from-emerald-500 to-teal-600 dark:from-emerald-900 dark:to-teal-900 transition-all duration-200 hover:shadow-lg aspect-square overflow-hidden">
          {/* Glass card */}
          <div
            className="bg-white/15 dark:bg-white/10 backdrop-blur-md rounded-[18px] border border-white/20 text-white relative overflow-hidden cursor-pointer group h-full flex flex-col"
            role="button"
            tabIndex={0}
            onClick={() => onViewProfile(worker.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onViewProfile(worker.id)
              }
            }}
          >
            {/* Subtle decorative blobs */}
            <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-emerald-400/10 pointer-events-none" />
            <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-teal-400/10 pointer-events-none" />

            <div className="relative p-3 sm:p-4 flex flex-col items-center text-center h-full overflow-hidden">
              {/* 1. AVATAR */}
              <Avatar className="h-14 w-14 border-2 border-white/30 shrink-0 mx-auto">
                {worker.user.profilePhoto ? (
                  <AvatarImage src={worker.user.profilePhoto} alt={worker.user.firstName} />
                ) : null}
                <AvatarFallback className="bg-white/20 text-white font-semibold text-lg">
                  {getInitials(worker.user.firstName, worker.user.lastName)}
                </AvatarFallback>
              </Avatar>

              {/* 2. NAME */}
              <h3 className="font-bold text-sm sm:text-base text-white truncate mt-2 w-full">
                {worker.user.firstName} {worker.user.lastName}
              </h3>

              {/* 3. LOCATION */}
              <div className="flex items-center gap-1 mt-0.5 text-white/70 text-xs">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate max-w-full">{formatLocation(worker)}</span>
              </div>

              {/* 4. STATUS + BADGES */}
              <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-xs rounded-full px-2.5 py-1 bg-white/15',
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-2 w-2 rounded-full',
                      worker.isAvailable
                        ? 'bg-emerald-300 animate-pulse'
                        : 'bg-amber-300'
                    )}
                  />
                  {worker.isAvailable ? 'खाली है ✓' : 'काम पर है ⏳'}
                </span>
                <span className="text-xs rounded-full px-2.5 py-1 bg-white/15">मजदूर</span>
              </div>

              {/* 5. SKILLS */}
              {visibleSkills.length > 0 && (
                <div className="mt-2 flex gap-1.5 flex-wrap justify-center">
                  {visibleSkills.map((ws) => (
                    <span
                      key={ws.skill.id}
                      className="bg-white/10 text-white/90 border border-white/10 text-xs rounded-full px-2.5 py-0.5"
                    >
                      {ws.skill.nameHindi}
                    </span>
                  ))}
                  {moreCount > 0 && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="bg-white/10 text-white/90 border border-white/10 text-xs rounded-full px-2.5 py-0.5 cursor-default">
                          +{moreCount} और
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-50">
                        <div className="flex flex-wrap gap-1">
                          {worker.skills.slice(2).map((ws) => (
                            <span key={ws.skill.id} className="text-xs">
                              {ws.skill.nameHindi},
                            </span>
                          ))}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              )}

              {/* 6. BOTTOM ROW - pushed to bottom */}
              <div className="mt-auto pt-3 border-t border-white/10 w-full flex flex-col items-center gap-2">
                <div className="flex items-center gap-1 text-white/60 text-xs">
                  <Clock className="h-3 w-3" />
                  <span>
                    {worker.hourlyRate > 0 && (
                      <span>₹{worker.hourlyRate}/घंटे</span>
                    )}
                    {worker.hourlyRate > 0 && worker.dailyRate > 0 && (
                      <span className="mx-1">|</span>
                    )}
                    {worker.dailyRate > 0 && (
                      <span>₹{worker.dailyRate}/दिन</span>
                    )}
                    {worker.hourlyRate === 0 && worker.dailyRate === 0 && (
                      <span>बातचीत संभव</span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    className="bg-white text-emerald-700 font-semibold rounded-full text-xs h-7 px-4 hover:bg-emerald-50 dark:hover:bg-emerald-50"
                    onClick={() => onViewProfile(worker.id)}
                  >
                    प्रोफ़ाइल देखें
                  </Button>
                  <button
                    className="h-7 w-7 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                    aria-label="Message"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-white" />
                  </button>
                  <button
                    className="h-7 w-7 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                    aria-label="Phone"
                  >
                    <Phone className="h-3.5 w-3.5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  // ─── Farmer Card (for bottom section) ──────────────────────────────────

  const FarmerCard = ({ farmer, index }: { farmer: FarmerListItem; index: number }) => (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={prefersReducedMotion || animationMode === 'off' ? undefined : cardHoverMotion}
      transition={prefersReducedMotion ? undefined : { type: 'spring', stiffness: 260, damping: 20 }}
      style={prefersReducedMotion ? undefined : { transformStyle: 'preserve-3d' }}
      role="button"
      tabIndex={0}
      onClick={() => onViewFarmerProfile?.(farmer.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onViewFarmerProfile?.(farmer.id)
        }
      }}
    >
      {/* Outer wrapper with amber-to-orange gradient border */}
      <div className="rounded-2xl p-0.5 bg-linear-to-br from-amber-500 to-orange-600 dark:from-amber-900 dark:to-orange-900 transition-all duration-200 hover:shadow-lg aspect-square overflow-hidden">
        {/* Glass card */}
        <div
          className="bg-white/15 dark:bg-white/10 backdrop-blur-md rounded-[18px] border border-white/20 text-white relative overflow-hidden cursor-pointer group h-full flex flex-col"
          role="button"
          tabIndex={0}
          onClick={() => onViewFarmerProfile?.(farmer.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onViewFarmerProfile?.(farmer.id)
            }
          }}
        >
          {/* Subtle decorative blobs */}
          <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-amber-400/10 pointer-events-none" />
          <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-orange-400/10 pointer-events-none" />

          <div className="relative p-3 sm:p-4 flex flex-col items-center text-center h-full overflow-hidden">
            {/* 1. AVATAR */}
            <Avatar className="h-14 w-14 border-2 border-white/30 shrink-0 mx-auto">
              {farmer.user.profilePhoto ? (
                <AvatarImage src={farmer.user.profilePhoto} alt={farmer.user.firstName} />
              ) : null}
              <AvatarFallback className="bg-white/20 text-white font-semibold text-lg">
                {getInitials(farmer.user.firstName, farmer.user.lastName)}
              </AvatarFallback>
            </Avatar>

            {/* 2. NAME */}
            <h3 className="font-bold text-sm sm:text-base text-white truncate mt-2 w-full">
              {farmer.user.firstName} {farmer.user.lastName}
            </h3>

            {/* 3. LOCATION */}
            <div className="flex items-center gap-1 mt-0.5 text-white/70 text-xs">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate max-w-full">{formatFarmerLocation(farmer)}</span>
            </div>

            {/* 4. BADGES */}
            <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs rounded-full px-2.5 py-1 bg-white/15">
                <Sprout className="h-3 w-3" />
                किसान
              </span>
              {farmer.farmType && (
                <span className="text-xs rounded-full px-2.5 py-1 bg-white/15">
                  {farmer.farmType}
                </span>
              )}
            </div>

            {/* 5. FARM NAME (if exists) */}
            {farmer.farmName && (
              <div className="mt-2 flex justify-center">
                <span className="text-xs rounded-full px-2.5 py-1 bg-white/10 border border-white/10">
                  {farmer.farmName}
                </span>
              </div>
            )}

            {/* 6. BOTTOM ROW - pushed to bottom */}
            <div className="mt-auto pt-3 border-t border-white/10 w-full flex flex-col items-center gap-2">
              <div className="flex items-center gap-1 text-white/60 text-xs">
                <Calendar className="h-3 w-3" />
                <span>
                  {farmer.createdAt
                    ? new Date(farmer.createdAt).toLocaleDateString('hi-IN', { year: 'numeric', month: 'short' })
                    : ''}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  className="bg-white text-amber-700 font-semibold rounded-full text-xs h-7 px-4 hover:bg-amber-50 dark:hover:bg-amber-50"
                  onClick={() => onViewFarmerProfile?.(farmer.id)}
                >
                  प्रोफ़ाइल देखें
                </Button>
                <button
                  className="h-7 w-7 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                  aria-label="Message"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-white" />
                </button>
                <button
                  className="h-7 w-7 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                  aria-label="Phone"
                >
                  <Phone className="h-3.5 w-3.5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )

  // ─── Main Render ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* ═══════════ HERO SECTION ═══════════ */}
      <section className="relative overflow-hidden bg-linear-to-br from-cyan-600 via-emerald-600 to-lime-500 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950 text-white min-h-150 sm:min-h-170 flex items-center">
        {/* Animated floating 3D shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-cyan-300/20 animate-float-1 blur-xl" />
          <div className="absolute top-40 -left-16 w-56 h-56 rounded-full bg-lime-300/15 animate-float-2 blur-lg" />
          <div className="absolute bottom-10 right-1/4 w-40 h-40 rounded-2xl bg-amber-300/15 rotate-45 animate-float-3" />
          <div className="absolute top-20 right-1/3 w-24 h-24 rounded-lg bg-white/10 rotate-12 animate-float-2" />
          <div className="absolute bottom-20 left-1/4 w-32 h-32 rounded-full bg-fuchsia-300/12 animate-float-1 blur-lg" />
          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />

          {/* Moving workers across multiple sectors */}
          <div className="absolute inset-0 hidden md:block">
            {sectorTracks.map((track) => {
              const Icon = track.icon
              return (
                <div key={track.key} className="absolute left-0 right-0" style={{ top: track.top }}>
                  <div className="absolute left-0 right-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
                  <motion.div
                    className="absolute left-[-28%] flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-sm"
                    animate={enableAnimatedTracks ? { x: ['0%', '185%'] } : { x: '84%' }}
                    transition={enableAnimatedTracks
                      ? { duration: track.duration * sectorTrackSpeed, repeat: Infinity, ease: 'linear', delay: track.delay }
                      : { duration: 0.2 }}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                      <Icon className="h-3.5 w-3.5 text-emerald-100" />
                    </span>
                    <span className="text-[11px] font-medium text-emerald-50/90 whitespace-nowrap">{track.label}</span>
                  </motion.div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-12 sm:py-16 w-full">
          <div className="flex flex-col items-center text-center">
            {/* 3D Title */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' as const }}
              className="mb-4"
            >
              <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6 shadow-lg shadow-black/20">
                <Zap className="h-4 w-4 text-yellow-300" />
                <span>भारत का सबसे बड़ा ग्रामीण रोज़गार पोर्टल</span>
                <Star className="h-3.5 w-3.5 text-yellow-300" />
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-3d-white leading-tight">
                गाँव रोज़गार
              </h1>
              <p className="mt-3 text-xl sm:text-2xl text-cyan-50 dark:text-emerald-100 font-light text-3d-white" style={{ fontSize: 'clamp(1.1rem, 3vw, 1.5rem)' }}>
                अपने गाँव के कारीगर और किसान खोजें
              </p>
            </motion.div>

            {/* Search Bar with gradient border */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' as const }}
              className="w-full max-w-2xl mx-auto mb-4"
            >
              <div className="relative gradient-border rounded-2xl">
                <div className="relative flex items-center bg-white dark:bg-emerald-950/90 rounded-2xl overflow-hidden">
                  <Search className="absolute left-4 h-5 w-5 text-emerald-500 dark:text-emerald-400" />
                  <Input
                    type="text"
                    placeholder="नाम, कौशल, गाँव, ज़िले से खोजें..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-12 pr-28 h-14 bg-transparent dark:bg-transparent text-foreground dark:text-white dark:placeholder:text-emerald-400/60 border-0 rounded-2xl text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none"
                  />
                  <Button
                    onClick={handleSearch}
                    size="lg"
                    className="absolute right-2 h-10 bg-linear-to-r from-cyan-600 via-emerald-600 to-lime-500 hover:from-cyan-700 hover:via-emerald-700 hover:to-lime-600 text-white rounded-xl px-6 font-semibold shadow-lg shadow-cyan-500/30"
                  >
                    <Search className="h-4 w-4 mr-1.5" />
                    खोजें
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* ═══ Search Type Toggle: मजदूर / किसान ═══ */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18, ease: 'easeOut' as const }}
              className="flex items-center gap-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-1 mb-4"
            >
              <button
                onClick={() => { setSearchType('worker'); setHasSearched(true) }}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  searchType === 'worker'
                    ? 'bg-linear-to-r from-emerald-50 to-cyan-50 text-emerald-700 shadow-md'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                )}
              >
                <HardHat className="h-4 w-4" />
                मजदूर खोजें
              </button>
              <button
                onClick={() => { setSearchType('farmer'); setHasSearched(true) }}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  searchType === 'farmer'
                    ? 'bg-linear-to-r from-amber-50 to-orange-50 text-orange-700 shadow-md'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                )}
              >
                <Sprout className="h-4 w-4" />
                किसान खोजें
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' as const }}
              className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-2 py-1 mb-4"
            >
              <span className="text-[11px] sm:text-xs text-white/80 font-medium px-2">Animation</span>
              {(['off', 'smooth', 'dynamic'] as AnimationMode[]).map((mode) => (
                <button
                  key={mode}
                  disabled={prefersReducedMotion}
                  onClick={() => setAnimationMode(mode)}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-all',
                    animationMode === mode
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-white/70 hover:text-white hover:bg-white/10',
                    prefersReducedMotion && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  {mode === 'off' ? 'Off' : mode === 'smooth' ? 'Smooth' : 'Dynamic'}
                </button>
              ))}
            </motion.div>

            {/* ═══ Cascading Filter Bar Below Search ═══ */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' as const }}
              className="w-full max-w-4xl mx-auto mb-6"
            >
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-white/70" />
                  <span className="text-sm font-medium text-white/90">फ़िल्टर — राज्य से वार्ड तक</span>
                  {activeFilterCount > 0 && (
                    <button
                      onClick={clearFilters}
                      className="ml-auto text-xs text-white/60 hover:text-white transition-colors flex items-center gap-1"
                    >
                      <X className="h-3 w-3" />
                      सब हटाएं
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  {/* State */}
                  <div className="flex-1 min-w-0">
                    <Select
                      value={filters.state || '__all'}
                      onValueChange={(v) => handleFilterChange('state', v)}
                    >
                      <SelectTrigger className="h-9 w-full bg-white/15 border-white/20 text-white text-sm rounded-lg focus:ring-white/30 [&>span]:text-white [&>svg]:text-white/70">
                        <SelectValue placeholder="राज्य" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी राज्य</SelectItem>
                        {states.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* District */}
                  <div className="flex-1 min-w-0">
                    <Select
                      value={filters.district || '__all'}
                      onValueChange={(v) => handleFilterChange('district', v)}
                      disabled={!filters.state || districts.length === 0}
                    >
                      <SelectTrigger className="h-9 w-full bg-white/15 border-white/20 text-white text-sm rounded-lg focus:ring-white/30 disabled:opacity-50 [&>span]:text-white [&>svg]:text-white/70">
                        <SelectValue placeholder={filters.state ? 'ज़िला' : 'पहले राज्य'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी ज़िले</SelectItem>
                        {districts.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Block */}
                  <div className="flex-1 min-w-0">
                    <Select
                      value={filters.block || '__all'}
                      onValueChange={(v) => handleFilterChange('block', v)}
                      disabled={!filters.district || blocks.length === 0}
                    >
                      <SelectTrigger className="h-9 w-full bg-white/15 border-white/20 text-white text-sm rounded-lg focus:ring-white/30 disabled:opacity-50 [&>span]:text-white [&>svg]:text-white/70">
                        <SelectValue placeholder={filters.district ? 'ब्लॉक' : 'पहले ज़िला'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी ब्लॉक</SelectItem>
                        {blocks.map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Village / Panchayat */}
                  <div className="flex-1 min-w-0">
                    <Input
                      type="text"
                      placeholder="गाँव / पंचायत"
                      value={filters.village}
                      onChange={(e) => handleFilterChange('village', e.target.value)}
                      className="h-9 w-full bg-white/15 border-white/20 text-white text-sm rounded-lg placeholder:text-white/50 focus-visible:ring-white/30"
                      disabled={!filters.state}
                    />
                  </div>

                  {/* Ward No */}
                  <div className="flex-1 min-w-0">
                    <Input
                      type="text"
                      placeholder="वार्ड नंबर"
                      value={filters.wardNo}
                      onChange={(e) => handleFilterChange('wardNo', e.target.value)}
                      className="h-9 w-full bg-white/15 border-white/20 text-white text-sm rounded-lg placeholder:text-white/50 focus-visible:ring-white/30"
                      disabled={!filters.state}
                    />
                  </div>

                  {/* Apply Button */}
                  <Button
                    onClick={handleSearch}
                    className="h-9 px-4 bg-white text-emerald-700 hover:bg-emerald-50 dark:bg-white dark:text-emerald-900 dark:hover:bg-emerald-100 font-semibold rounded-lg shrink-0 gap-1.5 shadow-lg"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">खोजें</span>
                  </Button>
                </div>
              </div>
            </motion.div>


            {/* ═══ Inline Search Results Below Filters ═══ */}
            {hasSearched && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-4xl mx-auto mt-4 mb-4"
              >
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 sm:p-4 max-h-100 overflow-y-auto custom-scrollbar">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-white/90 flex items-center gap-2">
                      {searchType === 'worker' ? <Users className="h-4 w-4" /> : <Sprout className="h-4 w-4" />}
                      {loading ? (
                        <span>खोज रहे हैं...</span>
                      ) : searchType === 'worker' ? (
                        <span>{pagination.total} मजदूर मिले</span>
                      ) : (
                        <span>{farmerPagination.total} किसान मिले</span>
                      )}
                    </span>
                    <button
                      onClick={() => setHasSearched(false)}
                      className="text-xs text-white/60 hover:text-white transition-colors flex items-center gap-1"
                    >
                      <X className="h-3 w-3" />
                      बंद करें
                    </button>
                  </div>

                  {searchType === 'worker' ? (
                    <>
                      {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {Array.from({ length: 6 }).map((_, i) => (
                            <WorkerCardSkeleton key={i} />
                          ))}
                        </div>
                      ) : workers.length === 0 ? (
                        <div className="text-center py-8">
                          <Search className="h-8 w-8 text-white/30 mx-auto mb-2" />
                          <p className="text-sm text-white/60">कोई मजदूर नहीं मिला</p>
                          <p className="text-xs text-white/40 mt-1">फ़िल्टर बदलकर दोबारा खोजें</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {workers.slice(0, 6).map((worker, index) => (
                            <WorkerCard key={worker.id} worker={worker} index={index} />
                          ))}
                        </div>
                      )}

                      {workers.length > 6 && (
                        <div className="text-center mt-3 pt-3 border-t border-white/10">
                          <button
                            onClick={() => {
                              document.getElementById('workers-section')?.scrollIntoView({ behavior: 'smooth' })
                            }}
                            className="text-xs text-white/70 hover:text-white transition-colors flex items-center gap-1 mx-auto"
                          >
                            सभी {pagination.total} मजदूर देखें
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {Array.from({ length: 6 }).map((_, i) => (
                            <WorkerCardSkeleton key={i} />
                          ))}
                        </div>
                      ) : farmers.length === 0 ? (
                        <div className="text-center py-8">
                          <Search className="h-8 w-8 text-white/30 mx-auto mb-2" />
                          <p className="text-sm text-white/60">कोई किसान नहीं मिला</p>
                          <p className="text-xs text-white/40 mt-1">फ़िल्टर बदलकर दोबारा खोजें</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {farmers.slice(0, 6).map((farmer, index) => (
                            <FarmerCard key={farmer.id} farmer={farmer} index={index} />
                          ))}
                        </div>
                      )}

                      {farmers.length > 6 && (
                        <div className="text-center mt-3 pt-3 border-t border-white/10">
                          <button
                            onClick={() => {
                              document.getElementById('workers-section')?.scrollIntoView({ behavior: 'smooth' })
                            }}
                            className="text-xs text-white/70 hover:text-white transition-colors flex items-center gap-1 mx-auto"
                          >
                            सभी {farmerPagination.total} किसान देखें
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            )}


            {/* Stats 3D Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' as const }}
              className="grid grid-cols-3 gap-3 sm:gap-5 w-full max-w-xl mx-auto mb-8"
            >
              {loadingStats ? (
                <>
                  <Skeleton className="h-20 sm:h-24 rounded-2xl bg-white/10" />
                  <Skeleton className="h-20 sm:h-24 rounded-2xl bg-white/10" />
                  <Skeleton className="h-20 sm:h-24 rounded-2xl bg-white/10" />
                </>
              ) : (
                <>
                  <div className="bg-linear-to-br from-emerald-500/25 to-cyan-500/20 backdrop-blur-md border border-white/25 rounded-2xl p-3 sm:p-4 text-center hover:from-emerald-500/35 hover:to-cyan-500/30 transition-all duration-300 hover:scale-105 hover:-translate-y-1 shadow-lg">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-300/30 flex items-center justify-center mx-auto mb-2">
                      <Users className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-200" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold">{stats?.totalWorkers || 0}+</p>
                    <p className="text-[10px] sm:text-xs text-emerald-200/80 font-medium">मजदूर</p>
                  </div>
                  <div className="bg-linear-to-br from-amber-500/25 to-orange-500/20 backdrop-blur-md border border-white/25 rounded-2xl p-3 sm:p-4 text-center hover:from-amber-500/35 hover:to-orange-500/30 transition-all duration-300 hover:scale-105 hover:-translate-y-1 shadow-lg">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-300/30 flex items-center justify-center mx-auto mb-2">
                      <Sprout className="h-5 w-5 sm:h-6 sm:w-6 text-amber-200" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold">{stats?.totalFarmers || 0}+</p>
                    <p className="text-[10px] sm:text-xs text-amber-200/80 font-medium">किसान</p>
                  </div>
                  <div className="bg-linear-to-br from-violet-500/25 to-fuchsia-500/20 backdrop-blur-md border border-white/25 rounded-2xl p-3 sm:p-4 text-center hover:from-violet-500/35 hover:to-fuchsia-500/30 transition-all duration-300 hover:scale-105 hover:-translate-y-1 shadow-lg">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-violet-300/30 flex items-center justify-center mx-auto mb-2">
                      <Map className="h-5 w-5 sm:h-6 sm:w-6 text-teal-200" />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold">{stats?.statesCovered || 0}+</p>
                    <p className="text-[10px] sm:text-xs text-violet-100/90 font-medium">राज्य</p>
                  </div>
                </>
              )}
            </motion.div>

            {/* Quick Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45, ease: 'easeOut' as const }}
              className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap"
            >
              <Button
                size="lg"
                className="bg-white text-emerald-700 hover:bg-emerald-50 dark:bg-white dark:text-emerald-900 dark:hover:bg-emerald-100 font-semibold rounded-xl shadow-xl shadow-black/10 dark:shadow-black/30 px-6 gap-2 hover:scale-105 transition-transform"
                onClick={() => {
                  setSearchType('worker')
                  setFilters((f) => ({ ...f, availableOnly: true }))
                  setHasSearched(true)
                }}
              >
                <Users className="h-4 w-4" />
                मजदूर खोजें
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-white/15 backdrop-blur border-white/30 text-white hover:bg-white/25 rounded-xl px-6 gap-2 font-semibold hover:scale-105 transition-transform"
                onClick={() => {
                  setSearchType('farmer')
                  setFilters((f) => ({ ...f, state: '' }))
                  setHasSearched(true)
                }}
              >
                <Sprout className="h-4 w-4" />
                किसान खोजें
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURE CARDS ═══════════ */}
      <section className="relative py-12 sm:py-16 bg-linear-to-b from-rose-50 via-amber-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950">
        <div className="pointer-events-none absolute inset-0 opacity-50">
          <div className="absolute top-8 left-10 h-28 w-28 rounded-full bg-fuchsia-200/50 blur-2xl" />
          <div className="absolute bottom-10 right-10 h-36 w-36 rounded-full bg-cyan-200/50 blur-2xl" />
        </div>
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
              className="text-center mb-10 relative"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground text-3d mb-3">
              हमारी सेवाएं
            </h2>
            <p className="text-slate-600 dark:text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto">
              ग्रामीण भारत को सशक्त बनाने के लिए हम ये सुविधाएं देते हैं
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <HardHat className="h-7 w-7" />,
                title: 'मजदूर खोजें',
                desc: 'अपने आसपास के कुशल मजदूर और कारीगर आसानी से खोजें',
                color: 'emerald',
                cardClass: 'card-3d-emerald',
                iconBg: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400',
              },
              {
                icon: <Sprout className="h-7 w-7" />,
                title: 'किसान कनेक्ट',
                desc: 'किसानों से सीधे जुड़ें और खेती के काम के लिए मजदूर बुक करें',
                color: 'amber',
                cardClass: 'card-3d-amber',
                iconBg: 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400',
              },
              {
                icon: <ShieldCheck className="h-7 w-7" />,
                title: 'वेरिफ़ाइड प्रोफ़ाइल',
                desc: 'सभी मजदूर और किसान की पुष्टि की गई प्रोफ़ाइल उपलब्ध हैं',
                color: 'teal',
                cardClass: 'card-3d-teal',
                iconBg: 'bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400',
              },
              {
                icon: <IndianRupee className="h-7 w-7" />,
                title: 'मुफ़्त सेवा',
                desc: 'रजिस्ट्रेशन और मजदूर खोजना पूरी तरह मुफ़्त है',
                color: 'purple',
                cardClass: 'card-3d-purple',
                iconBg: 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400',
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className={`${feature.cardClass} rounded-2xl p-6 text-center border border-white/60 dark:border-border bg-white/80 dark:bg-card/80 backdrop-blur-sm cursor-default`}>
                  <div className={`w-16 h-16 rounded-2xl ${feature.iconBg} flex items-center justify-center mx-auto mb-4`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section className="py-12 sm:py-16 bg-muted/30 dark:bg-muted/10">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground text-3d mb-3">
              कैसे काम करता है
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
              सिर्फ़ 3 आसान कदमों में अपना काम पूरा करें
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Connection line */}
            <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5 bg-linear-to-r from-emerald-300 via-amber-300 to-teal-300 dark:from-emerald-700 dark:via-amber-700 dark:to-teal-700 rounded-full" />

            {[
              {
                step: '01',
                icon: <User className="h-6 w-6" />,
                title: 'रजिस्टर करें',
                desc: 'मजदूर या किसान के रूप में मुफ़्त रजिस्ट्रेशन करें और अपनी प्रोफ़ाइल बनाएं',
                cardClass: 'box-3d-emerald',
                stepBg: 'bg-emerald-500',
              },
              {
                step: '02',
                icon: <Search className="h-6 w-6" />,
                title: 'खोजें और फ़िल्टर करें',
                desc: 'राज्य, ज़िला, कौशल के हिसाब से मजदूर खोजें और सबसे अच्छा चुनें',
                cardClass: 'box-3d-amber',
                stepBg: 'bg-amber-500',
              },
              {
                step: '03',
                icon: <Phone className="h-6 w-6" />,
                title: 'संपर्क करें',
                desc: 'सीधे फ़ोन कॉल या WhatsApp से मजदूर से बात करें और काम शुरू करें',
                cardClass: 'box-3d-teal',
                stepBg: 'bg-teal-500',
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.15 }}
                className="relative"
              >
                <Card className={`${item.cardClass} rounded-2xl p-6 text-center border border-border dark:border-border`}>
                  <div className={`w-14 h-14 rounded-full ${item.stepBg} text-white flex items-center justify-center mx-auto mb-4 shadow-lg relative z-10`}>
                    {item.icon}
                  </div>
                  <div className="text-xs font-bold text-muted-foreground tracking-widest mb-2">STEP {item.step}</div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ MAIN CONTENT AREA — Profiles Grid ═══════════ */}
      <section id="workers-section" className="relative overflow-hidden bg-linear-to-br from-emerald-700 via-green-800 to-teal-900 dark:from-emerald-950 dark:via-green-950 dark:to-teal-950 text-white py-10 sm:py-14">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-emerald-400/10 animate-float-1" />
          <div className="absolute bottom-10 -left-16 w-56 h-56 rounded-full bg-teal-400/10 animate-float-2" />
          <div className="absolute top-1/2 right-1/4 w-40 h-40 rounded-2xl bg-amber-400/5 rotate-45 animate-float-3" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              {searchType === 'worker' ? (
                <><HardHat className="h-4 w-4 text-emerald-300" /><span>मजदूर प्रोफ़ाइल</span></>
              ) : (
                <><Sprout className="h-4 w-4 text-amber-300" /><span>किसान प्रोफ़ाइल</span></>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              {searchType === 'worker' ? 'उपलब्ध मजदूर' : 'उपलब्ध किसान'}
            </h2>
            <p className="text-white/70 text-sm">
              {loading ? 'लोड हो रहा है...' : searchType === 'worker' ? (
                `${pagination.total} मजदूर मिले`
              ) : (
                `${farmerPagination.total} किसान मिले`
              )}
            </p>
          </motion.div>

        {/* Filter Controls Bar */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            {isMobile ? (
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="gap-2 rounded-lg bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white">
                    <Filter className="h-4 w-4" />
                    फ़िल्टर
                    {activeFilterCount > 0 && (
                      <Badge className="bg-emerald-600 text-white ml-1 h-5 w-5 p-0 text-[10px] flex items-center justify-center rounded-full">
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85vh]">
                  <SheetHeader>
                    <SheetTitle>फ़िल्टर</SheetTitle>
                    <SheetDescription>
                      अपनी खोज को सही मजदूर तक सीमित करें
                    </SheetDescription>
                  </SheetHeader>
                  <ScrollArea className="h-[calc(85vh-120px)] px-4">
                    {filterPanelContent}
                  </ScrollArea>
                </SheetContent>
              </Sheet>
            ) : (
              <Button
                variant="outline"
                className="gap-2 rounded-lg bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white"
                onClick={() => setSheetOpen(!sheetOpen)}
              >
                <Filter className="h-4 w-4" />
                फ़िल्टर
                {activeFilterCount > 0 && (
                  <Badge className="bg-emerald-600 text-white ml-1 h-5 w-5 p-0 text-[10px] flex items-center justify-center rounded-full">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            )}

            <span className="text-sm text-white/70">
              {loading ? (
                <Skeleton className="h-5 w-40 inline-block bg-white/20" />
              ) : searchType === 'worker' ? (
                <>
                  <span className="font-medium text-white">
                    {workers.length}
                  </span>{' '}
                  में से{' '}
                  <span className="font-medium text-white">
                    {pagination.total}
                  </span>{' '}
                  मजदूर दिख रहे हैं
                </>
              ) : (
                <>
                  <span className="font-medium text-white">
                    {farmers.length}
                  </span>{' '}
                  में से{' '}
                  <span className="font-medium text-white">
                    {farmerPagination.total}
                  </span>{' '}
                  किसान दिख रहे हैं
                </>
              )}
            </span>
          </div>

          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-white/60 hover:text-red-300 hover:bg-white/10"
              onClick={clearFilters}
            >
              <X className="h-3.5 w-3.5 mr-1" />
              सब हटाएं
            </Button>
          )}
        </div>

        {/* Desktop Filter Panel (collapsible) */}
        {!isMobile && (
          <motion.div
            initial={false}
            animate={{ height: sheetOpen ? 'auto' : 0, opacity: sheetOpen ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <Card className="mb-6 bg-white/10 backdrop-blur-md border border-white/20 text-white">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* State */}
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-white/80">राज्य चुनें</Label>
                    <Select
                      value={filters.state || '__all'}
                      onValueChange={(v) => handleFilterChange('state', v)}
                    >
                      <SelectTrigger className="w-full bg-white/15 border-white/20 text-white [&>span]:text-white [&>svg]:text-white/70">
                        <SelectValue placeholder="राज्य चुनें" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी राज्य</SelectItem>
                        {states.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* District */}
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-white/80">ज़िला चुनें</Label>
                    <Select
                      value={filters.district || '__all'}
                      onValueChange={(v) => handleFilterChange('district', v)}
                      disabled={!filters.state || districts.length === 0}
                    >
                      <SelectTrigger className="w-full bg-white/15 border-white/20 text-white [&>span]:text-white [&>svg]:text-white/70 disabled:opacity-50">
                        <SelectValue placeholder={filters.state ? 'ज़िला चुनें' : 'पहले राज्य चुनें'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी ज़िले</SelectItem>
                        {districts.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Skill */}
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-white/80">कौशल चुनें</Label>
                    <Select
                      value={filters.skill || '__all'}
                      onValueChange={(v) => handleFilterChange('skill', v)}
                    >
                      <SelectTrigger className="w-full bg-white/15 border-white/20 text-white [&>span]:text-white [&>svg]:text-white/70">
                        <SelectValue placeholder="कौशल चुनें" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी कौशल</SelectItem>
                        {Object.entries(skillsGrouped).map(([category, skills]) => (
                          <SelectGroup key={category}>
                            <SelectLabel>{categoryLabels[category] || category}</SelectLabel>
                            {skills.map((sk) => (
                              <SelectItem key={sk.id} value={sk.nameEnglish}>
                                {sk.nameHindi}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Gender */}
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-white/80">लिंग चुनें</Label>
                    <Select
                      value={filters.gender || '__all'}
                      onValueChange={(v) => handleFilterChange('gender', v)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="सभी लिंग" />
                      </SelectTrigger>
                      <SelectContent>
                        {genderOptions.map((g) => (
                          <SelectItem key={g.value || '__all'} value={g.value || '__all'}>
                            {g.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Additional Filters Row */}
                <div className="mt-4 flex flex-wrap items-end gap-4">
                  {/* Block */}
                  <div className="flex flex-col gap-1.5 min-w-45">
                    <Label className="text-xs font-medium text-white/80">ब्लॉक चुनें</Label>
                    <Select
                      value={filters.block || '__all'}
                      onValueChange={(v) => handleFilterChange('block', v)}
                      disabled={!filters.district || blocks.length === 0}
                    >
                      <SelectTrigger className="w-full bg-white/15 border-white/20 text-white [&>span]:text-white [&>svg]:text-white/70 disabled:opacity-50">
                        <SelectValue placeholder={filters.district ? 'ब्लॉक चुनें' : 'पहले ज़िला चुनें'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__all">सभी ब्लॉक</SelectItem>
                        {blocks.map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Rate Range */}
                  <div className="flex flex-col gap-1.5 min-w-55">
                    <Label className="text-xs font-medium text-white/80">दर सीमा (₹/दिन)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="न्यूनतम ₹"
                        value={filters.minRate}
                        onChange={(e) => handleFilterChange('minRate', e.target.value)}
                        className="flex-1 bg-white/15 border-white/20 text-white placeholder:text-white/50"
                      />
                      <span className="text-white/70 text-sm">-</span>
                      <Input
                        type="number"
                        placeholder="अधिकतम ₹"
                        value={filters.maxRate}
                        onChange={(e) => handleFilterChange('maxRate', e.target.value)}
                        className="flex-1 bg-white/15 border-white/20 text-white placeholder:text-white/50"
                      />
                    </div>
                  </div>

                  {/* Available Only */}
                  <div className="flex items-center justify-center h-9 gap-2 ml-auto">
                    <Label htmlFor="available-toggle-desktop" className="text-sm font-medium whitespace-nowrap text-white">
                      सिर्फ़ खाली मजदूर
                    </Label>
                    <Switch
                      id="available-toggle-desktop"
                      checked={filters.availableOnly}
                      onCheckedChange={(checked) => handleFilterChange('availableOnly', checked)}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex gap-2 justify-end">
                  <Button
                    onClick={() => {
                      setSheetOpen(false)
                      setHasSearched(true)
                    }}
                    className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold"
                  >
                    फ़िल्टर लगाएं
                  </Button>
                  <Button variant="outline" onClick={clearFilters} className="bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white">
                    फ़िल्टर हटाएं
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Active Filter Badges */}
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-4">
            {filters.state && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                राज्य: {filters.state}
                <button onClick={() => removeFilterBadge('state')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.district && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                ज़िला: {filters.district}
                <button onClick={() => removeFilterBadge('district')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.block && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                ब्लॉक: {filters.block}
                <button onClick={() => removeFilterBadge('block')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.village && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                गाँव: {filters.village}
                <button onClick={() => handleFilterChange('village', '')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.wardNo && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                वार्ड: {filters.wardNo}
                <button onClick={() => handleFilterChange('wardNo', '')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.skill && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                कौशल: {filters.skill}
                <button onClick={() => removeFilterBadge('skill')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.gender && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                लिंग: {genderLabel(filters.gender)}
                <button onClick={() => removeFilterBadge('gender')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {(filters.minRate || filters.maxRate) && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                ₹{filters.minRate || '0'} - ₹{filters.maxRate || '∞'}
                <button onClick={() => { handleFilterChange('minRate', ''); handleFilterChange('maxRate', '') }} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.availableOnly && (
              <Badge variant="secondary" className="gap-1 pr-1 py-1 bg-white/15 text-white/90 border border-white/20">
                सिर्फ़ खाली मजदूर
                <button onClick={() => removeFilterBadge('availableOnly')} className="ml-1 hover:bg-white/20 rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}

        {/* Cards Grid - Workers or Farmers based on searchType */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <WorkerCardSkeleton key={i} />
            ))}
          </div>
        ) : searchType === 'worker' && workers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-20 w-20 rounded-full bg-white/10 flex items-center justify-center mb-4">
              <Search className="h-10 w-10 text-white/40" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">
              कोई मजदूर नहीं मिला
            </h3>
            <p className="text-white/60 text-sm max-w-sm mb-4">
              अपने इलाके में मजदूर खोजने के लिए फ़िल्टर या खोज बदलकर देखें।
            </p>
            <Button
              variant="outline"
              className="gap-2 bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white"
              onClick={clearFilters}
            >
              <Filter className="h-4 w-4" />
              सभी फ़िल्टर हटाएं
            </Button>
          </div>
        ) : searchType === 'farmer' && farmers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-20 w-20 rounded-full bg-white/10 flex items-center justify-center mb-4">
              <Sprout className="h-10 w-10 text-white/40" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">
              कोई किसान नहीं मिला
            </h3>
            <p className="text-white/60 text-sm max-w-sm mb-4">
              अपने इलाके में किसान खोजने के लिए फ़िल्टर या खोज बदलकर देखें।
            </p>
            <Button
              variant="outline"
              className="gap-2 bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white"
              onClick={clearFilters}
            >
              <Filter className="h-4 w-4" />
              सभी फ़िल्टर हटाएं
            </Button>
          </div>
        ) : searchType === 'worker' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {workers.map((worker, index) => (
              <WorkerCard key={worker.id} worker={worker} index={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {farmers.map((farmer, index) => (
              <FarmerCard key={farmer.id} farmer={farmer} index={index} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && (searchType === 'worker' ? pagination.totalPages : farmerPagination.totalPages) > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-8 pb-4">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="gap-1 rounded-lg bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">पिछला</span>
            </Button>

            {getPageNumbers().map((page, idx) =>
              page === '...' ? (
                <span
                  key={`dots-${idx}`}
                  className="px-2 text-white/60 text-sm select-none"
                >
                  ...
                </span>
              ) : (
                <Button
                  key={page}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "rounded-lg min-w-9",
                    currentPage === page
                      ? 'bg-white text-emerald-700 hover:bg-emerald-50'
                      : 'bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white'
                  )}
                >
                  {page}
                </Button>
              )
            )}

            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === (searchType === 'worker' ? pagination.totalPages : farmerPagination.totalPages)}
              onClick={() => handlePageChange(currentPage + 1)}
              className="gap-1 rounded-lg bg-white/15 border-white/20 text-white hover:bg-white/25 hover:text-white disabled:opacity-50"
            >
              <span className="hidden sm:inline">अगला</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
        </div>
      </section>
    </div>
  )
}
