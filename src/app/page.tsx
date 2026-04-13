'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, LogOut, LayoutDashboard, UserCircle, Home, Landmark, Wrench, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { useAuthStore } from '@/store/auth-store'
import { useTheme } from '@/components/theme-provider'
import HomeView from '@/components/portal/HomeView'
import LoginView from '@/components/portal/LoginView'
import WorkerRegisterView from '@/components/portal/WorkerRegisterView'
import FarmerRegisterView from '@/components/portal/FarmerRegisterView'
import AdminRegisterView from '@/components/portal/AdminRegisterView'
import RegisterSelectView from '@/components/portal/RegisterSelectView'
import WorkerProfileView from '@/components/portal/WorkerProfileView'
import FarmerProfileView from '@/components/portal/FarmerProfileView'
import DashboardView from '@/components/portal/DashboardView'
import { Toaster } from 'sonner'
import PWAInstallPrompt from '@/components/PWAInstallPrompt'

type ViewType = 'home' | 'login' | 'register-select' | 'worker-register' | 'farmer-register' | 'admin-register' | 'profile' | 'farmer-profile' | 'dashboard'

function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Use rAF to avoid synchronous setState-in-effect lint warning
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  if (!mounted) {
    return <div className={`w-9 h-9 ${className}`} />
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className={className}
      aria-label="टीम बदलें"
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 text-amber-400" />
      ) : (
        <Moon className="h-4 w-4 text-gray-600" />
      )}
    </Button>
  )
}

export default function MainApp() {
  const [view, setView] = useState<ViewType>('home')
  const [homeNavTab, setHomeNavTab] = useState<'home' | 'worker' | 'farmer'>('home')
  const [homeSearchType, setHomeSearchType] = useState<'worker' | 'farmer'>('worker')
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null)
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [googleError, setGoogleError] = useState('')
  const { user, isAuthenticated, logout } = useAuthStore()
  const login = useAuthStore((s) => s.login)

  const navigate = useCallback((v: ViewType) => {
    setView(v)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Hydrate auth store from localStorage on client mount
  const hydrate = useAuthStore((s) => s.hydrate)
  useEffect(() => { hydrate() }, [hydrate])

  // Handle Google OAuth redirect callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const authToken = params.get('google_auth')
    const googleErr = params.get('google_error')

    // Clean URL params immediately
    if (authToken || googleErr) {
      window.history.replaceState({}, '', '/')
    }

    if (authToken) {
      fetch(`/api/auth/google/session?token=${authToken}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            login(data.data.user, data.data.profile)
            navigate('dashboard')
          }
        })
        .catch(() => { /* session expired */ })
    } else if (googleErr) {
      requestAnimationFrame(() => {
        setGoogleError(googleErr)
        navigate('login')
      })
    }
  }, [login, navigate])

  const handleViewProfile = useCallback((workerId: string) => {
    setSelectedFarmerId(null)
    setSelectedWorkerId(workerId)
    setView('profile')
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleViewFarmerProfile = useCallback((farmerId: string) => {
    setSelectedWorkerId(null)
    setSelectedFarmerId(farmerId)
    setView('farmer-profile')
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleLoginRequired = useCallback(() => {
    navigate('login')
  }, [navigate])

  const handleSwitchToRegister = useCallback((role: string) => {
    if (role === 'farmer') navigate('farmer-register')
    else if (role === 'admin') navigate('admin-register')
    else navigate('worker-register')
  }, [navigate])

  const handleSelectRegisterRole = useCallback((role: string) => {
    if (role === 'farmer') navigate('farmer-register')
    else if (role === 'admin') navigate('admin-register')
    else navigate('worker-register')
  }, [navigate])

  const handleRegisterSuccess = useCallback(() => {
    navigate('dashboard')
  }, [navigate])

  const handleLogout = useCallback(() => {
    logout()
    navigate('home')
  }, [logout, navigate])

  const handleBack = useCallback(() => {
    setSelectedWorkerId(null)
    setSelectedFarmerId(null)
    navigate('home')
  }, [navigate])

  const handleDashboardClick = useCallback(() => {
    if (isAuthenticated) navigate('dashboard')
    else navigate('login')
  }, [isAuthenticated, navigate])

  const handleHomeClick = useCallback(() => {
    setHomeNavTab('home')
    setHomeSearchType('worker')
    navigate('home')
  }, [navigate])

  const handleHomeTabClick = useCallback((type: 'worker' | 'farmer') => {
    setHomeNavTab(type)
    setHomeSearchType(type)
    navigate('home')

    // Wait for HomeView to render, then move user directly to profile results section.
    setTimeout(() => {
      document.getElementById('workers-section')?.scrollIntoView({ behavior: 'smooth' })
    }, 250)
  }, [navigate])

  const navItems = [
    { id: 'home', label: 'होम', icon: Home, action: handleHomeClick, isActive: view === 'home' && homeNavTab === 'home' },
    { id: 'worker', label: 'मजदूर', icon: Wrench, action: () => handleHomeTabClick('worker'), isActive: view === 'home' && homeNavTab === 'worker' },
    { id: 'farmer', label: 'किसान', icon: Landmark, action: () => handleHomeTabClick('farmer'), isActive: view === 'home' && homeNavTab === 'farmer' },
    ...(isAuthenticated
      ? [
          { id: 'dashboard', label: 'डैशबोर्ड', icon: LayoutDashboard, action: handleDashboardClick, isActive: view === 'dashboard' },
          {
            id: 'logout',
            label: 'लॉगआउट',
            icon: LogOut,
            action: handleLogout,
            isActive: false,
          },
        ]
      : [
          { id: 'login', label: 'लॉगिन', icon: UserCircle, action: () => navigate('login'), isActive: view === 'login' },
        ]),
  ]

  const renderView = () => {
    switch (view) {
      case 'home':
        return <HomeView onViewProfile={handleViewProfile} onLoginRequired={handleLoginRequired} onViewFarmerProfile={handleViewFarmerProfile} selectedSearchType={homeSearchType} />
      case 'login':
        return <LoginView onSwitchToRegister={() => navigate('register-select')} onLoginSuccess={() => navigate('dashboard')} initialError={googleError} />
      case 'register-select':
        return <RegisterSelectView onSelectRole={handleSelectRegisterRole} onBack={() => navigate('login')} />
      case 'worker-register':
        return <WorkerRegisterView onBack={() => navigate('register-select')} onRegisterSuccess={handleRegisterSuccess} />
      case 'farmer-register':
        return <FarmerRegisterView onBack={() => navigate('register-select')} onRegisterSuccess={handleRegisterSuccess} />
      case 'admin-register':
        return <AdminRegisterView onBack={() => navigate('register-select')} onRegisterSuccess={handleRegisterSuccess} />
      case 'profile':
        return selectedWorkerId ? (
          <WorkerProfileView workerId={selectedWorkerId} onBack={handleBack} onLoginRequired={handleLoginRequired} />
        ) : null
      case 'farmer-profile':
        return selectedFarmerId ? (
          <FarmerProfileView farmerId={selectedFarmerId} onBack={handleBack} onLoginRequired={handleLoginRequired} />
        ) : null
      case 'dashboard':
        return isAuthenticated ? <DashboardView onViewProfile={handleViewProfile} onViewFarmerProfile={handleViewFarmerProfile} /> : <LoginView onSwitchToRegister={() => navigate('register-select')} onLoginSuccess={() => navigate('dashboard')} />
      default:
        return <HomeView onViewProfile={handleViewProfile} onLoginRequired={handleLoginRequired} onViewFarmerProfile={handleViewFarmerProfile} selectedSearchType={homeSearchType} />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-40 dark:bg-[rgba(13,27,20,0.85)] bg-white/80 backdrop-blur-xl border-b border-emerald-100 dark:border-emerald-900/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Logo */}
            <button onClick={handleHomeClick} className="flex items-center gap-2 group">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-linear-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200/50 dark:shadow-emerald-900/50 group-hover:shadow-emerald-300/60 dark:group-hover:shadow-emerald-800/60 transition-all duration-300 group-hover:scale-105">
                <Landmark className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-base sm:text-lg font-bold text-foreground leading-tight">गाँव रोज़गार</h1>
                <p className="text-[10px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-medium -mt-0.5">गाँव रोज़गार पोर्टल</p>
              </div>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.slice(0, -1).map((item) => (
                <Button
                  key={item.label}
                  variant="ghost"
                  size="sm"
                  onClick={item.action}
                  className={item.isActive
                    ? 'relative text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 gap-1.5 font-semibold ring-1 ring-emerald-300/60 dark:ring-emerald-700/70'
                    : 'relative text-muted-foreground hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 gap-1.5 font-medium transition-colors'}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                  {item.isActive ? (
                    <motion.span
                      layoutId="desktop-nav-active-pill"
                      className="absolute left-2 right-2 -bottom-0.5 h-0.5 rounded-full bg-linear-to-r from-emerald-400 via-emerald-500 to-teal-400 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  ) : null}
                </Button>
              ))}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {isAuthenticated && user ? (
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">स्वागत है,</span>
                  <span className="text-sm font-semibold text-foreground">
                    {user.firstName}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-full font-medium capitalize">
                    {user.role === 'worker' ? 'मजदूर' : user.role === 'farmer' ? 'किसान' : 'एडमिन'}
                  </span>
                </div>
              ) : null}
              {isAuthenticated ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="hidden md:flex text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800/50 gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  लॉगआउट
                </Button>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigate('login')} className="border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30">
                    लॉगिन
                  </Button>
                  <Button size="sm" onClick={() => navigate('register-select')} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200/50 dark:shadow-emerald-900/50">
                    रजिस्टर
                  </Button>
                </div>
              )}

              {/* Theme Toggle - Desktop */}
              <div className="hidden md:block">
                <ThemeToggle />
              </div>

              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72 bg-background border-border">
                  <SheetTitle className="flex items-center gap-2 mb-6">
                    <div className="w-8 h-8 bg-linear-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
                      <Landmark className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-foreground">गाँव रोज़गार</span>
                  </SheetTitle>
                  <nav className="flex flex-col gap-1">
                    {navItems.map((item) => (
                      <button
                        key={item.label}
                        onClick={item.action}
                        className={item.isActive
                          ? 'relative flex items-center gap-3 px-3 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-300/60 dark:ring-emerald-700/70 text-sm font-semibold'
                          : 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors text-sm font-medium'}
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                        {item.isActive ? (
                          <motion.span
                            layoutId="mobile-nav-active-pill"
                            className="absolute left-2 right-2 -bottom-0.5 h-0.5 rounded-full bg-linear-to-r from-emerald-400 via-emerald-500 to-teal-400 dark:from-emerald-300 dark:via-emerald-400 dark:to-teal-300"
                            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                          />
                        ) : null}
                      </button>
                    ))}
                    {/* Theme Toggle - Mobile */}
                    <div className="flex items-center gap-3 px-3 py-2.5">
                      <Moon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-muted-foreground">डार्क मोड</span>
                      <div className="ml-auto">
                        <ThemeToggle />
                      </div>
                    </div>
                    {isAuthenticated ? null : (
                      <button
                        onClick={() => navigate('register-select')}
                        className="mt-2 flex items-center justify-center gap-2 px-3 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-semibold"
                      >
                        अभी रजिस्टर करें
                      </button>
                    )}
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ─── Footer ─── */}
      <footer className="mt-auto bg-background border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
            {/* Brand */}
            <div className="col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-linear-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
                  <Landmark className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">गाँव रोज़गार</h3>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">गाँव रोज़गार पोर्टल</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                भारत भर के ग्रामीण कारीगरों और किसानों को जोड़ रहे हैं। अपने खेती और निर्माण के काम के लिए विश्वसनीय स्थानीय प्रतिभा खोजें।
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-foreground text-sm mb-3">त्वरित लिंक</h4>
              <ul className="space-y-2">
                {['मजदूर खोजें', 'किसान खोजें', 'मजदूर के रूप में रजिस्टर', 'किसान के रूप में रजिस्टर'].map((label, idx) => (
                  <li key={label}>
                    <button
                      onClick={() => {
                        if (idx === 0) handleHomeTabClick('worker')
                        else if (idx === 1) handleHomeTabClick('farmer')
                        else if (idx === 2) navigate('worker-register')
                        else if (idx === 3) navigate('farmer-register')
                      }}
                      className="text-xs text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Skills */}
            <div>
              <h4 className="font-semibold text-foreground text-sm mb-3">लोकप्रिय कौशल</h4>
              <ul className="space-y-2">
                {['राज मिस्त्री (Masonry)', 'बढ़ई (Carpentry)', 'प्लंबर (Plumbing)', 'बिजली मिस्त्री (Electrician)'].map((skill) => (
                  <li key={skill}>
                    <span className="text-xs text-muted-foreground">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold text-foreground text-sm mb-3">संपर्क</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>📧 support@gaonrozgar.in</li>
                <li>📞 +91 1800-XXX-XXXX</li>
                <li>📍 India</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="text-center sm:text-left">
              <p className="text-xs text-muted-foreground">
                © 2025 गाँव रोज़गार - गाँव रोज़गार पोर्टल। सर्वाधिकार सुरक्षित।
              </p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
                Developed by Naveen
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors">गोपनीयता नीति</span>
              <span className="hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors">सेवा की शर्तें</span>
            </div>
          </div>
        </div>
      </footer>

      <Toaster position="top-center" richColors closeButton />
      <PWAInstallPrompt />
    </div>
  )
}
