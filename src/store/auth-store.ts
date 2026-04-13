import { create } from 'zustand'

export interface User {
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

export interface WorkerProfile {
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
  skills: { skill: { id: string; nameHindi: string; nameEnglish: string; category: string } }[]
}

export interface FarmerProfile {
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
}

interface AuthState {
  user: User | null
  profile: WorkerProfile | FarmerProfile | null
  isAuthenticated: boolean
  _hasHydrated: boolean
  setUser: (user: User | null) => void
  setProfile: (profile: WorkerProfile | FarmerProfile | null) => void
  login: (user: User, profile: WorkerProfile | FarmerProfile | null) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  // Always initialize with null/false on both server and client
  // to avoid hydration mismatch. Client will hydrate via useEffect.
  user: null,
  profile: null,
  isAuthenticated: false,
  _hasHydrated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  setProfile: (profile) => set({ profile }),

  login: (user, profile) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vjp_user', JSON.stringify(user))
      localStorage.setItem('vjp_profile', JSON.stringify(profile))
    }
    set({ user, profile, isAuthenticated: true })
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vjp_user')
      localStorage.removeItem('vjp_profile')
    }
    set({ user: null, profile: null, isAuthenticated: false })
  },

  hydrate: () => {
    try {
      if (typeof window === 'undefined') return
      const userStr = localStorage.getItem('vjp_user')
      const profileStr = localStorage.getItem('vjp_profile')
      const user = userStr ? JSON.parse(userStr) : null
      const profile = profileStr ? JSON.parse(profileStr) : null
      set({
        user,
        profile,
        isAuthenticated: !!user,
        _hasHydrated: true,
      })
    } catch {
      set({ _hasHydrated: true })
    }
  },
}))
