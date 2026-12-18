import { useEffect, useMemo, useRef, useState } from 'react'
import { getDocuments, getTransactions, removeDocument, saveDocument, saveTransaction } from './lib/storage'
import { getLynkCheckoutUrl } from './lib/lynk'
import { isSupabaseConfigured, supabase, supabaseConfigError } from './lib/supabase'
import AdminDashboard from './AdminDashboard'
import './App.css'

function isAdminRoute() {
  return /^\/admin(?:\/|$)/.test(window.location.pathname)
}

const CATEGORIES = ['Academic', 'Business', 'Finance', 'Personal', 'Work', 'Others']
const STORAGE_PLANS = [
  { id: 'free', name: 'Free', capacity: 5, price: 0 },
  { id: 'starter', name: 'Premium Starter', capacity: 50, price: 9900 },
  { id: 'plus', name: 'Premium Plus', capacity: 100, price: 17900 },
  { id: 'pro', name: 'Premium Pro', capacity: 200, price: 29900 },
]
const TRANSACTION_SELECT = 'id,user_id,plan_id,amount,status,payment_proof,payment_proof_uploaded_at,payment_email,payment_reference,rejection_reason,created_at'
const CATEGORY_RULES = [
  ['Finance', /\b(invoice|receipt|tax|bank|budget|payment|financial|expense|statement)\b/i],
  ['Academic', /\b(academic|assignment|lecture|thesis|research|school|university|study|exam)\b/i],
  ['Business', /\b(business|proposal|client|contract|company|meeting|strategy|marketing)\b/i],
  ['Work', /\b(work|project|report|brief|roadmap|team|employee|performance|design)\b/i],
  ['Personal', /\b(personal|family|medical|health|travel|insurance|home|passport)\b/i],
]
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { id: 'documents', label: 'My documents', icon: 'file' },
  { id: 'upload', label: 'Upload documents', icon: 'upload' },
  { id: 'categories', label: 'Categories', icon: 'folder' },
]

function getStoredPlanId() {
  try {
    const planId = sessionStorage.getItem('documind-selected-plan')
    return STORAGE_PLANS.some((plan) => plan.id === planId) ? planId : null
  } catch {
    return null
  }
}

function isPasswordRecoveryRedirect() {
  const url = new URL(window.location.href)
  return url.pathname === '/reset-password'
    || url.pathname === '/admin/reset-password'
    || url.searchParams.has('code')
    || url.searchParams.get('auth') === 'recovery'
    || url.searchParams.get('type') === 'recovery'
    || new URLSearchParams(url.hash.slice(1)).get('type') === 'recovery'
}

function clearPasswordRecoveryRedirect() {
  const url = new URL(window.location.href)
  url.pathname = isAdminRoute() ? '/admin' : '/'
  url.searchParams.delete('auth')
  url.searchParams.delete('type')
  url.searchParams.delete('code')
  url.searchParams.delete('error')
  url.searchParams.delete('error_description')
  url.hash = ''
  window.history.replaceState(window.history.state, '', url)
}

function getAuthenticatedPage() {
  const selectedPlanId = getStoredPlanId()
  return selectedPlanId && selectedPlanId !== 'free' ? 'checkout' : 'dashboard'
}

function getAuthErrorMessage(error) {
  const message = `${error?.code || ''} ${error?.message || ''}`.toLowerCase()

  if (message.includes('invalid login credentials') || message.includes('invalid credentials')) {
    return 'Email atau password salah. Periksa kembali kredensial Anda.'
  }
  if (message.includes('email_not_confirmed') || message.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Buka tautan konfirmasi yang dikirim Supabase sebelum login.'
  }
  if (error?.status === 429 || message.includes('rate limit') || message.includes('too many requests') || message.includes('over_request_rate_limit')) {
    return 'Terlalu banyak percobaan. Tunggu beberapa menit sebelum mencoba lagi.'
  }
  if (message.includes('invalid api key') || message.includes('invalid jwt') || message.includes('supabaseurl is required')) {
    return 'Konfigurasi Supabase tidak valid. Periksa VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY, lalu redeploy.'
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Tidak dapat terhubung ke Supabase. Periksa koneksi dan konfigurasi URL proyek.'
  }
  return error?.message || 'Login gagal. Silakan coba lagi.'
}

function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    file: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" /><path d="M13 3v7h7M8 15h8M8 18h6" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V4a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2.9z" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    down: <path d="m7 10 5 5 5-5" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v3h14v-3" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
    fileText: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" /><path d="M13 3v7h7M8 14h8M8 17h8" /></>,
    pdf: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" /><path d="M13 3v7h7" /><path d="M8 17v-4h1.5a1 1 0 0 1 0 2H8m5 2v-4h1a2 2 0 0 1 0 4h-1m4-4v4m0-4h2" /></>,
    word: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" /><path d="M13 3v7h7M8 14l1.2 4 1.2-3 1.2 3 1.2-4" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2zM19 15l1 2.5 2 1-2 1L19 22l-1-2.5-2-1 2-1z" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11" /><path d="m9 12 2 2 4-4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    cloud: <><path d="M20 16.5a4.5 4.5 0 0 0-2.5-8.3 6 6 0 0 0-11.4 1.6A4 4 0 0 0 7 18h12" /><path d="m9 13 3-3 3 3m-3-3v8" /></>,
  }
  return <svg {...shared}>{paths[name] || paths.file}</svg>
}

function categorize(text) {
  for (const [category, pattern] of CATEGORY_RULES) {
    if (pattern.test(text)) return category
  }
  return 'Others'
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileType(name) {
  const extension = name.split('.').pop()?.toLowerCase()
  if (extension === 'pdf') return 'PDF'
  if (extension === 'docx') return 'DOCX'
  return 'TXT'
}

function createUniqueId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
}

function mapSupabaseTransaction(transaction) {
  const plan = STORAGE_PLANS.find((item) => item.id === transaction.plan_id)
  const status = transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)
  const proofName = transaction.payment_proof?.split('/').pop() || null
  return {
    id: transaction.id,
    userId: transaction.user_id,
    planId: transaction.plan_id,
    planName: plan?.name || transaction.plan_id,
    capacity: plan?.capacity || 0,
    amount: transaction.amount,
    status,
    proof: null,
    proofName,
    paymentProof: transaction.payment_proof,
    paymentEmail: transaction.payment_email,
    paymentReference: transaction.payment_reference,
    rejectionReason: transaction.rejection_reason,
    createdAt: transaction.created_at,
    proofSubmittedAt: transaction.payment_proof_uploaded_at,
    isServerManaged: true,
  }
}

function fileIcon(type) {
  return type === 'PDF' ? 'pdf' : type === 'DOCX' ? 'word' : 'fileText'
}

function App() {
  const adminRoute = isAdminRoute()
  const [currentUser, setCurrentUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [authReady, setAuthReady] = useState(() => !isSupabaseConfigured || !supabase)
  const [documents, setDocuments] = useState([])
  const [transactions, setTransactions] = useState([])
  const [page, setPage] = useState(() => adminRoute ? 'auth' : 'landing')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [selectedPlanId, setSelectedPlanId] = useState(getStoredPlanId)
  const [activeTransactionId, setActiveTransactionId] = useState(null)
  const [authMode, setAuthMode] = useState(() => adminRoute ? 'login' : 'register')
  const [authNotice, setAuthNotice] = useState('')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState(null)
  const [busy, setBusy] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isTransactionsLoading, setIsTransactionsLoading] = useState(true)
  const [isCreatingTransaction, setIsCreatingTransaction] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [storageQuota, setStorageQuota] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [preferences, setPreferences] = useState(() => {
    try {
      return {
        name: localStorage.getItem('documind-name') || 'My Library',
        compact: localStorage.getItem('documind-compact') === 'true',
      }
    } catch {
      return { name: 'My Library', compact: false }
    }
  })
  const inputRef = useRef(null)
  const searchInputRef = useRef(null)
  const dragDepth = useRef(0)
  const recoveryRedirect = useRef(isPasswordRecoveryRedirect())
  const recoverySignOut = useRef(false)
  const [dragging, setDragging] = useState(false)
  const currentUserId = currentUser?.id

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined

    let active = true
    let authEventHandled = false

    function applyAuthSession(event, session) {
      const user = session?.user || null
      setCurrentUser(user)
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
        setProfileLoading(Boolean(user))
        setProfileError('')
      } else if (!user) {
        setProfileLoading(false)
        setProfileError('')
      }
      setAuthReady(true)

      if (user) {
        if (event === 'PASSWORD_RECOVERY' || (event === 'INITIAL_SESSION' && recoveryRedirect.current)) {
          recoveryRedirect.current = false
          clearPasswordRecoveryRedirect()
          setPage('reset-password')
        } else if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
          setProfile(null)
          setDocuments([])
          setTransactions([])
          setIsLoading(true)
          setIsTransactionsLoading(true)
          setPage(adminRoute ? 'auth' : getAuthenticatedPage())
        }
        return
      }

      setProfile(null)
      setProfileLoading(false)
      if (event === 'PASSWORD_RECOVERY' || (event === 'INITIAL_SESSION' && recoveryRedirect.current)) {
        recoveryRedirect.current = false
        clearPasswordRecoveryRedirect()
        setPage('reset-password')
      } else if (event === 'INITIAL_SESSION') {
        setPage(adminRoute ? 'auth' : 'landing')
      }
      if (event === 'SIGNED_OUT') {
        setDocuments([])
        setTransactions([])
        setSelectedPlanId(null)
        setSelectedDocument(null)
        setActiveTransactionId(null)
        setPreferences({ name: 'My Library', compact: false })
        if (recoverySignOut.current) {
          recoverySignOut.current = false
          setAuthMode('login')
          setAuthNotice('Your password has been updated. Sign in with your new password.')
          setPage('auth')
        } else {
          setPage(adminRoute ? 'auth' : 'landing')
          if (adminRoute) setAuthMode('login')
        }
        try {
          sessionStorage.removeItem('documind-selected-plan')
        } catch (error) {
          console.error('Could not clear the selected plan after sign-out:', error)
          setToast({ type: 'error', text: 'The selected plan could not be cleared from this browser.' })
        }
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      authEventHandled = true
      if (active) applyAuthSession(event, session)
    })

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error
        if (active && !authEventHandled) applyAuthSession('INITIAL_SESSION', data.session)
      })
      .catch((error) => {
        console.error('Could not restore the Supabase session:', error)
        if (active && !authEventHandled) {
          setCurrentUser(null)
          setProfile(null)
          setPage('landing')
          setAuthReady(true)
          setToast({ type: 'error', text: 'Could not restore your sign-in session. Please log in again.' })
        }
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [adminRoute])

  useEffect(() => {
    if (!currentUserId || !supabase) return undefined
    let active = true

    supabase.from('profiles')
      .select('id, full_name, email, role, active_plan, storage_limit_bytes, subscription_started_at, subscription_expires_at, created_at')
      .eq('id', currentUserId)
      .maybeSingle()
      .then(async ({ data, error }) => {
        if (error) throw error
        if (!active) return

        if (adminRoute && (!data || data.role !== 'admin')) {
          setAuthNotice('Akun ini bukan admin.')
          setAuthMode('login')
          setProfile(null)
          const { error: signOutError } = await supabase.auth.signOut()
          if (signOutError) throw signOutError
          return
        }
        if (!data) throw new Error('Your profile was not found. Check the Supabase signup trigger and profile RLS policy.')

        setProfile(data)
        setProfileError('')
        setAuthNotice('')
        setPage(data.role === 'admin' ? 'admin' : getAuthenticatedPage())
        let savedName = null
        let savedCompact = null
        try {
          savedName = localStorage.getItem(`documind-name-${currentUserId}`)
          savedCompact = localStorage.getItem(`documind-compact-${currentUserId}`)
        } catch (storageError) {
          console.error('Could not load local display preferences:', storageError)
          setToast({ type: 'error', text: 'Local display preferences could not be loaded.' })
        }
        setPreferences((current) => ({
          ...current,
          name: savedName || data.full_name || current.name,
          compact: savedCompact === null ? current.compact : savedCompact === 'true',
        }))
      })
      .catch((error) => {
        console.error('Could not load the Supabase profile:', error)
        if (active) {
          setProfile(null)
          setProfileError(error.message || 'Could not load your Supabase profile.')
          setToast({ type: 'error', text: error.message || 'Could not load your Supabase profile.' })
        }
      })
      .finally(() => {
        if (active) setProfileLoading(false)
      })

    return () => { active = false }
  }, [currentUserId, adminRoute])

  useEffect(() => {
    if (!currentUserId || !supabase) return undefined
    let active = true

    async function refreshProfile() {
      try {
        const { data, error } = await supabase.from('profiles')
          .select('id, full_name, email, role, active_plan, storage_limit_bytes, subscription_started_at, subscription_expires_at, created_at')
          .eq('id', currentUserId)
          .maybeSingle()
        if (error) throw error
        if (adminRoute && (!data || data.role !== 'admin')) {
          setAuthNotice('Akun ini bukan admin.')
          setAuthMode('login')
          setProfile(null)
          const { error: signOutError } = await supabase.auth.signOut()
          if (signOutError) throw signOutError
          return
        }
        if (!data) throw new Error('Your profile was not found.')
        if (active) {
          setProfile(data)
          setProfileError('')
        }
      } catch (error) {
        console.error('Could not refresh the Supabase profile:', error)
        if (active) {
          if (adminRoute) setProfileError(error.message || 'Could not verify the Admin role.')
          setToast({ type: 'error', text: error.message || 'Could not refresh your Supabase profile.' })
        }
      }
    }

    window.addEventListener('focus', refreshProfile)
    return () => {
      active = false
      window.removeEventListener('focus', refreshProfile)
    }
  }, [currentUserId, adminRoute])

  useEffect(() => {
    let active = true
    if (!currentUserId) return undefined
    if (!navigator.storage?.estimate) return undefined

    navigator.storage.estimate()
      .then(({ quota }) => {
        if (active && quota) setStorageQuota(quota)
      })
      .catch((error) => console.error('Could not estimate browser storage:', error))

    return () => { active = false }
  }, [currentUserId, documents.length])

  useEffect(() => {
    if (!currentUserId) return undefined
    let active = true
    getDocuments(currentUserId)
      .then((items) => {
        if (active) {
          setCurrentTime(Date.now())
          setDocuments(items.sort((a, b) => b.addedAt.localeCompare(a.addedAt)))
        }
      })
      .catch((error) => {
        console.error('Could not load the document library:', error)
        if (active) setToast({ type: 'error', text: 'Could not open local document storage. Try refreshing the page.' })
      })
      .finally(() => active && setIsLoading(false))
    return () => { active = false }
  }, [currentUserId])

  useEffect(() => {
    if (!currentUserId) return undefined
    let active = true
    const loadTransactions = supabase
      ? Promise.all([
        supabase.from('transactions')
        .select(TRANSACTION_SELECT)
        .eq('user_id', currentUserId)
        .order('created_at', { ascending: false })
        .then(({ data, error }) => {
          if (error) throw error
          return (data || []).map(mapSupabaseTransaction)
        }),
        getTransactions(currentUserId),
      ]).then(([serverTransactions, localTransactions]) => [
        ...serverTransactions,
        ...localTransactions
          .filter((local) => !serverTransactions.some((server) => server.id === local.id))
          .map((local) => ({ ...local, isServerManaged: false })),
      ])
      : getTransactions(currentUserId)
    loadTransactions
      .then((items) => {
        if (active) setTransactions(items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
      })
      .catch((error) => {
        console.error('Could not load transaction history:', error)
        if (active) setToast({ type: 'error', text: error.message || 'Could not load transaction history.' })
      })
      .finally(() => active && setIsTransactionsLoading(false))
    return () => { active = false }
  }, [currentUserId])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPage('search')
        setQuery('')
        setActiveCategory('All')
        setSelectedDocument(null)
        window.setTimeout(() => searchInputRef.current?.focus(), 0)
      }
      if (event.key === 'Escape') {
        setSelectedDocument(null)
        setMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const categoryCounts = useMemo(() => CATEGORIES.map((name) => ({
    name,
    count: documents.filter((item) => item.category === name).length,
  })), [documents])

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return documents.filter((document) => {
      const matchesCategory = activeCategory === 'All' || document.category === activeCategory
      const matchesQuery = !normalizedQuery || `${document.name} ${document.content || ''} ${document.category}`.toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesQuery
    })
  }, [documents, activeCategory, query])

  const totalSize = documents.reduce((total, item) => total + item.size, 0)
  const storagePercent = storageQuota ? Math.min(100, totalSize / storageQuota * 100) : null
  const maxCategoryCount = Math.max(1, ...categoryCounts.map((item) => item.count))
  const selectedPlan = STORAGE_PLANS.find((plan) => plan.id === selectedPlanId)
  const activeTransaction = transactions.find((item) => item.id === activeTransactionId)
  const activePlan = STORAGE_PLANS.find((plan) => plan.id === profile?.active_plan) || STORAGE_PLANS[0]
  const accountName = profile?.full_name || currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0] || preferences.name
  const accountEmail = profile?.email || currentUser?.email || ''

  function persistSelectedPlan(planId) {
    setSelectedPlanId(planId)
    try {
      if (planId) sessionStorage.setItem('documind-selected-plan', planId)
      else sessionStorage.removeItem('documind-selected-plan')
    } catch (error) {
      console.error('Could not preserve the selected plan for this session:', error)
      setToast({ type: 'error', text: 'Your plan selection could not be saved for a page refresh.' })
    }
  }

  function openAuth(mode) {
    if (!selectedPlanId) persistSelectedPlan('free')
    setAuthMode(mode)
    setPage('auth')
  }

  function choosePublicPlan(plan) {
    persistSelectedPlan(plan.id)
    if (currentUser) {
      setPage(plan.id === 'free' ? 'dashboard' : 'checkout')
      return
    }
    setAuthMode('register')
    setPage('auth')
  }

  async function signOut() {
    if (!supabase) {
      setToast({ type: 'error', text: 'Supabase is not configured, so sign-out is unavailable.' })
      return
    }

    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Could not sign out from Supabase:', error)
      setToast({ type: 'error', text: error.message || 'Could not sign out. Please try again.' })
      return
    }

    try {
      sessionStorage.removeItem('documind-selected-plan')
    } catch (error) {
      console.error('Could not clear the selected plan after sign-out:', error)
      setToast({ type: 'error', text: 'The selected plan could not be cleared from this browser.' })
    }
  }

  async function returnToLoginFromRecovery() {
    clearPasswordRecoveryRedirect()
    setAuthMode('login')
    if (currentUser && supabase) {
      try {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      } catch (error) {
        console.error('Could not leave the password recovery session:', error)
        setToast({ type: 'error', text: 'Could not leave the recovery session. Please try again.' })
        return
      }
    }
    setPage('auth')
  }

  async function updatePassword(password) {
    if (!supabase) {
      return { success: false, message: 'Password reset is unavailable because Supabase is not configured.' }
    }

    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      console.error('Could not update the password:', error)
      const message = error.message?.toLowerCase() || ''
      return {
        success: false,
        message: message.includes('weak password') || message.includes('password should be at least')
          ? 'Choose a stronger password that meets the Supabase password requirements.'
          : 'The password could not be updated. The reset link may have expired; request a new one and try again.',
      }
    }

    recoverySignOut.current = true
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) throw signOutError
    } catch (signOutError) {
      recoverySignOut.current = false
      console.error('Password updated but sign-out failed:', signOutError)
      setPage('settings')
      setToast({ type: 'error', text: 'Your password was updated. Sign out from Settings, then log in with your new password.' })
      return {
        success: false,
        message: 'Your password was updated, but automatic sign-out failed. Use Settings to sign out, then log in with your new password.',
      }
    }

    return { success: true }
  }

  function navigate(target) {
    setPage(target)
    setMenuOpen(false)
    if (target !== 'documents' && target !== 'categories') setActiveCategory('All')
    if (target !== 'search') setQuery('')
    setSelectedDocument(null)
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length || busy) return
    const supported = files.filter((file) => /\.(pdf|docx|txt)$/i.test(file.name))
    const unsupportedCount = files.length - supported.length
    if (!supported.length) {
      setToast({ type: 'error', text: 'Choose a PDF, DOCX, or TXT file to upload.' })
      return
    }
    const storageLimit = Number(profile?.storage_limit_bytes) || 5 * 1024 ** 3
    const selectedSize = supported.reduce((total, file) => total + file.size, 0)
    if (totalSize + selectedSize > storageLimit) {
      setToast({ type: 'error', text: `These files exceed your ${activePlan.capacity} GB storage quota. Free up space or upgrade your plan before uploading.` })
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    setBusy(true)
    let added = 0
    let failed = 0
    const newDocuments = []

    for (const file of supported) {
      try {
        const content = fileType(file.name) === 'TXT' ? await file.text() : ''
        const document = {
          id: createUniqueId(),
          name: file.name,
          type: fileType(file.name),
          category: categorize(`${file.name} ${content}`),
          size: file.size,
          addedAt: new Date().toISOString(),
          content,
          file,
        }
        await saveDocument(document, currentUser.id)
        newDocuments.push(document)
        added += 1
      } catch (error) {
        console.error(`Could not save ${file.name}:`, error)
        failed += 1
      }
    }

    if (newDocuments.length) setDocuments((current) => [...newDocuments, ...current])
    if (newDocuments.length) setCurrentTime(Date.now())
    setBusy(false)
    setPage('documents')
    setActiveCategory('All')
    setToast({
      type: failed || unsupportedCount ? 'error' : 'success',
      text: `${added} ${added === 1 ? 'document' : 'documents'} added${failed ? `; ${failed} could not be saved` : ''}${unsupportedCount ? `; ${unsupportedCount} unsupported file${unsupportedCount === 1 ? '' : 's'} skipped` : ''}.`,
    })
    if (inputRef.current) inputRef.current.value = ''
  }

  async function deleteDocument(document) {
    try {
      await removeDocument(document.id, currentUser.id)
      setDocuments((current) => current.filter((item) => item.id !== document.id))
      if (selectedDocument?.id === document.id) setSelectedDocument(null)
      setToast({ type: 'success', text: 'Document deleted from this device.' })
    } catch (error) {
      console.error('Could not delete the document:', error)
      setToast({ type: 'error', text: 'This document could not be deleted. Please try again.' })
    }
  }

  function downloadDocument(document) {
    if (!document.file) {
      setToast({ type: 'error', text: 'The original file is not available in local storage.' })
      return
    }
    const url = URL.createObjectURL(document.file)
    const link = window.document.createElement('a')
    link.href = url
    link.download = document.name
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function updatePreference(key, value) {
    const next = { ...preferences, [key]: value }
    setPreferences(next)
    try {
      const storageKey = currentUser ? `documind-${key}-${currentUser.id}` : `documind-${key}`
      localStorage.setItem(storageKey, String(value))
    } catch (error) {
      console.error('Could not save the display preference:', error)
      setToast({ type: 'error', text: 'Your preference could not be saved in this browser.' })
    }
  }

  function showDocuments(category = 'All') {
    setPage('documents')
    setActiveCategory(category)
    setQuery('')
    setSelectedDocument(null)
  }

  function openSearch(value = '') {
    setPage('search')
    setQuery(value)
    setActiveCategory('All')
    setSelectedDocument(null)
  }

  function choosePlan(plan) {
    if (plan.id === 'free') return
    persistSelectedPlan(plan.id)
    setPage('checkout')
    setSelectedDocument(null)
  }

  async function createPaymentTransaction(plan) {
    if (!currentUser || !plan || plan.id === 'free' || isCreatingTransaction) return
    if (!supabase) {
      setToast({ type: 'error', text: 'Supabase is required to create an order.' })
      return
    }

    setIsCreatingTransaction(true)
    try {
      const { data, error } = await supabase.from('transactions')
        .insert({
          user_id: currentUser.id,
          plan_id: plan.id,
          amount: plan.price,
          status: 'pending',
        })
        .select(TRANSACTION_SELECT)
        .single()
      if (error) throw error
      const transaction = mapSupabaseTransaction(data)
      setTransactions((current) => [transaction, ...current])
      setActiveTransactionId(transaction.id)
      setToast({ type: 'success', text: 'Order saved as Pending. Continue to Lynk.id to complete your payment.' })
      return transaction
    } catch (error) {
      console.error('Could not create the payment order:', error)
      setToast({ type: 'error', text: error.message || 'The order could not be saved. Please try again.' })
      return null
    } finally {
      setIsCreatingTransaction(false)
    }
  }

  async function confirmCheckout() {
    if (!currentUser) {
      openAuth('register')
      return null
    }
    return createPaymentTransaction(selectedPlan)
  }

  async function confirmPayment(transaction, confirmation) {
    if (!currentUser || !supabase || !transaction || transaction.status !== 'Pending') return

    setIsCreatingTransaction(true)
    try {
      const { data, error } = await supabase.from('transactions')
        .update({
          payment_email: confirmation.email.trim().toLowerCase(),
          payment_reference: confirmation.reference.trim(),
        })
        .eq('id', transaction.id)
        .eq('user_id', currentUser.id)
        .eq('status', 'pending')
        .select(TRANSACTION_SELECT)
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('This order is no longer pending. Refresh your transaction history.')

      let savedTransaction = mapSupabaseTransaction(data)
      let proofUploadFailed = false
      if (confirmation.proofFile) {
        const file = confirmation.proofFile
        const safeFileName = file.name.replace(/[^\w.-]+/g, '_').slice(-100) || 'payment-proof'
        const proofId = createUniqueId()
        const proofPath = `${currentUser.id}/${savedTransaction.id}/${proofId}-${safeFileName}`
        try {
          const { error: uploadError } = await supabase.storage
            .from('payment-proofs')
            .upload(proofPath, file, { contentType: file.type, upsert: false })
          if (uploadError) throw uploadError

          const { data: updatedData, error: updateError } = await supabase.from('transactions')
            .update({ payment_proof: proofPath })
            .eq('id', savedTransaction.id)
            .eq('user_id', currentUser.id)
            .eq('status', 'pending')
            .select(TRANSACTION_SELECT)
            .maybeSingle()
          if (updateError || !updatedData) {
            const { error: removeError } = await supabase.storage.from('payment-proofs').remove([proofPath])
            if (removeError) console.error('Could not remove the unused payment proof:', removeError)
            if (updateError) throw updateError
            throw new Error('The payment confirmation is saved, but its proof could not be attached.')
          }
          savedTransaction = mapSupabaseTransaction(updatedData)
        } catch (proofError) {
          console.error('The payment confirmation was saved, but the optional proof upload failed:', proofError)
          proofUploadFailed = true
        }
      }

      setTransactions((current) => current.map((item) => item.id === savedTransaction.id ? savedTransaction : item))
      persistSelectedPlan(null)
      setPage('transactions')
      setToast({
        type: proofUploadFailed ? 'error' : 'success',
        text: proofUploadFailed
          ? 'Payment details saved as Pending, but the optional image could not be uploaded. Admin can still verify the Lynk.id reference.'
          : 'Payment confirmation saved as Pending. An Admin will verify the Lynk.id payment before activating your plan.',
      })
    } catch (error) {
      console.error('Could not save the payment confirmation:', error)
      setToast({ type: 'error', text: error.message || 'The payment confirmation could not be saved. Please try again.' })
    } finally {
      setIsCreatingTransaction(false)
    }
  }

  async function retryTransaction(transaction) {
    const plan = STORAGE_PLANS.find((item) => item.id === transaction.planId)
    if (!plan) {
      setToast({ type: 'error', text: 'This plan is no longer available. Choose another plan to continue.' })
      return
    }
    persistSelectedPlan(plan.id)
    setPage('checkout')
  }

  async function submitPaymentProof(file) {
    if (!activeTransaction || activeTransaction.status !== 'Pending' || !file) return false

    const updatedTransaction = {
      ...activeTransaction,
      proof: file,
      proofName: file.name,
      proofSubmittedAt: new Date().toISOString(),
    }

    try {
      if (supabase) {
        const safeFileName = file.name.replace(/[^\w.-]+/g, '_').slice(-100) || 'payment-proof'
        const proofId = createUniqueId()
        const proofPath = `${currentUser.id}/${activeTransaction.id}/${proofId}-${safeFileName}`
        const { error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(proofPath, file, { contentType: file.type, upsert: false })
        if (uploadError) throw uploadError

        const { data, error: updateError } = await supabase.from('transactions')
          .update({ payment_proof: proofPath })
          .eq('id', activeTransaction.id)
          .eq('user_id', currentUser.id)
          .eq('status', 'pending')
          .select(TRANSACTION_SELECT)
          .maybeSingle()
        if (updateError || !data) {
          const { error: removeError } = await supabase.storage.from('payment-proofs').remove([proofPath])
          if (removeError) console.error('Could not remove the unused payment proof:', removeError)
          if (updateError) throw updateError
          throw new Error('This transaction is no longer pending. Refresh your transaction history.')
        }
        const savedTransaction = mapSupabaseTransaction(data)
        setTransactions((current) => current.map((item) => item.id === savedTransaction.id ? savedTransaction : item))
        setToast({ type: 'success', text: 'Payment proof submitted. The transaction remains Pending until Admin verification.' })
        return true
      }

      await saveTransaction(updatedTransaction)
      setTransactions((current) => current.map((item) => item.id === updatedTransaction.id ? updatedTransaction : item))
      setToast({ type: 'success', text: 'Proof saved in this browser. The transaction remains Pending until admin verification.' })
      return true
    } catch (error) {
      console.error('Could not submit the payment proof:', error)
      setToast({ type: 'error', text: error.message || 'The proof could not be submitted. Please try again.' })
      return false
    }
  }

  function viewTransaction(transaction) {
    if (transaction.status === 'Pending' && transaction.isServerManaged) {
      setActiveTransactionId(transaction.id)
      setPage('payment')
    }
  }

  const titleMap = {
    dashboard: ['Good morning,', 'Your workspace'],
    documents: ['Your library', 'My documents'],
    upload: ['Add to your library', 'Upload documents'],
    search: ['Find what you need', 'Smart search'],
    categories: ['A place for everything', 'Categories'],
    settings: ['Make it yours', 'Settings'],
    premium: ['Choose your storage', 'Premium Storage'],
    checkout: ['Review your order', 'Checkout'],
    payment: ['Review your payment', 'Lynk.id confirmation'],
    transactions: ['Your orders', 'Transactions'],
  }

  const publicProps = {
    onChoosePlan: choosePublicPlan,
    onOpenAuth: openAuth,
    onViewPlans: () => setPage('plans'),
    onReturnHome: () => setPage('landing'),
  }

  if (supabaseConfigError) {
    return <main className="auth-loading" role="alert">
      <section className="auth-card">
        <h1>Supabase configuration error</h1>
        <p className="auth-error">{supabaseConfigError}</p>
        <p className="auth-intro">Set the required VITE_* values in the deployment environment and redeploy this app.</p>
      </section>
    </main>
  }

  if (!authReady) {
    return <main className="auth-loading" role="status">Checking your Supabase session…</main>
  }

  if (page === 'reset-password') {
    return <ResetPasswordPage
      hasSession={Boolean(currentUser)}
      onUpdatePassword={updatePassword}
      onBackToLogin={returnToLoginFromRecovery}
    />
  }

  if (currentUser && profileLoading) {
    return <main className="auth-loading" role="status">Loading your secure account profile…</main>
  }

  if (currentUser && profileError) {
    return <main className="auth-loading" role="alert">
      <p>Your account profile could not be verified: {profileError}</p>
      <button className="button button-secondary" type="button" onClick={signOut}>Sign out</button>
    </main>
  }

  if (currentUser && profile?.role === 'admin') {
    return <AdminDashboard supabase={supabase} profile={profile} email={currentUser.email} onLogout={signOut} />
  }

  if (adminRoute && currentUser) {
    return <main className="auth-loading" role={profileError ? 'alert' : 'status'}>
      {profileError || 'Verifying admin access…'}
      {profileError && <button className="button button-secondary" type="button" onClick={signOut}>Sign out</button>}
    </main>
  }

  if (!currentUser) {
    if (page === 'auth') {
      return <AuthPage
        mode={authMode}
        adminOnly={adminRoute}
        selectedPlan={selectedPlan}
        notice={authNotice}
        onClearNotice={() => setAuthNotice('')}
        onModeChange={(mode) => {
          setAuthNotice('')
          setAuthMode(mode)
        }}
        onForgotPassword={() => setPage('forgot-password')}
        onBack={() => setPage('plans')}
      />
    }
    if (page === 'forgot-password') return <ForgotPasswordPage onBackToLogin={() => setPage('auth')} />
    if (page === 'plans') return <PlansPage {...publicProps} />
    return <LandingPage {...publicProps} />
  }

  return (
    <div className={`app-shell${preferences.compact ? ' compact-mode' : ''}${dragging ? ' is-dragging' : ''}`} onDragEnter={(event) => {
      if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); dragDepth.current += 1; setDragging(true) }
    }} onDragOver={(event) => { if (event.dataTransfer.types.includes('Files')) event.preventDefault() }} onDragLeave={(event) => {
      if (event.dataTransfer.types.includes('Files')) { dragDepth.current -= 1; if (dragDepth.current <= 0) { dragDepth.current = 0; setDragging(false) } }
    }} onDrop={(event) => {
      if (event.dataTransfer.files.length) { event.preventDefault(); dragDepth.current = 0; setDragging(false); addFiles(event.dataTransfer.files) }
    }}>
      <input ref={inputRef} className="visually-hidden" type="file" tabIndex={-1} aria-hidden="true" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" multiple onChange={(event) => addFiles(event.target.files)} />
      {dragging && <div className="drop-overlay"><div className="drop-card"><Icon name="upload" size={30} /><strong>Drop your files to add them</strong><span>PDF, DOCX, and TXT files are supported</span></div></div>}
      <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}>
        <button className="brand" type="button" onClick={() => navigate('dashboard')} aria-label="DocuMind home">
          <span className="brand-mark"><Icon name="fileText" size={21} strokeWidth={2} /></span>
          <span className="brand-name">docu<span>mind</span></span>
        </button>
        <div className="workspace-switcher">
          <span className="workspace-avatar">{accountName.trim().charAt(0).toUpperCase() || 'U'}</span>
          <span className="workspace-copy"><strong>{accountName}</strong><small>{accountEmail || 'Supabase account'}</small></span>
        </div>
        <p className="sidebar-label">WORKSPACE</p>
        <label className="sidebar-search">
          <Icon name="search" size={18} />
          <input ref={searchInputRef} type="search" value={page === 'search' ? query : ''} onChange={(event) => openSearch(event.target.value)} onFocus={() => { if (page !== 'search') openSearch('') }} placeholder="Search your documents..." aria-label="Search your documents" />
        </label>
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button type="button" key={item.id} className={`nav-item${page === item.id || (page === 'detail' && item.id === 'documents') ? ' active' : ''}`} onClick={() => item.id === 'upload' ? (navigate('upload'), inputRef.current?.click()) : navigate(item.id)}>
              <Icon name={item.icon} size={19} /><span>{item.label}</span>
              {item.id === 'documents' && documents.length > 0 && <span className="nav-count">{documents.length}</span>}
            </button>
          ))}
        </nav>
        <div className="storage-card">
          <div className="storage-heading"><Icon name="cloud" size={17} /><span>Local storage</span><span className="storage-percent">{storagePercent === null ? '—' : `${Math.round(storagePercent)}%`}</span></div>
          <div className="storage-track"><span style={{ width: `${storagePercent === null ? 0 : Math.min(100, Math.max(totalSize ? 0.5 : 0, storagePercent))}%` }} /></div>
          <p>{formatBytes(totalSize)} used <span>· stored on this device</span></p>
        </div>
        <p className="sidebar-label account-label">ACCOUNT / PREFERENCES</p>
        <button className={`nav-item${page === 'premium' || page === 'transactions' ? ' active' : ''}`} type="button" onClick={() => navigate('premium')}><Icon name="cloud" size={19} /><span>Premium Storage</span></button>
        <button className={`nav-item settings-link${page === 'settings' ? ' active' : ''}`} type="button" onClick={() => navigate('settings')}><Icon name="settings" size={19} /><span>Settings</span></button>
        <div className="sidebar-spacer" />
        <button className="profile-button" type="button" onClick={() => navigate('settings')}><span className="profile-avatar">{accountName.trim().charAt(0).toUpperCase() || 'U'}</span><span className="profile-copy"><strong>{accountName}</strong><small>{accountEmail || 'Supabase account'}</small></span></button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu icon-button" aria-label="Open navigation menu" onClick={() => setMenuOpen((open) => !open)}><Icon name="menu" /></button>
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={15} /><strong>{page === 'detail' ? 'Document details' : titleMap[page]?.[1] || 'Dashboard'}</strong></div>
          <div className="topbar-actions">
            <button type="button" className="icon-button notification-button" aria-label="Notifications" onClick={() => setToast({ type: 'success', text: 'Server notifications are not connected in this browser demo.' })}><Icon name="bell" size={19} /></button>
            <button type="button" className="top-avatar" onClick={() => navigate('settings')} aria-label="Open account settings">{preferences.name.trim().charAt(0).toUpperCase() || 'U'}</button>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div><p className="eyebrow">{titleMap[page]?.[1] || 'Document details'}</p><h1>{page === 'dashboard' ? <>{titleMap.dashboard[0]} <span>{accountName === 'My Library' ? 'there' : accountName.split(' ')[0]} <span className="wave">✦</span></span></> : page === 'detail' ? 'Document details' : titleMap[page]?.[0]}</h1>
              {page === 'dashboard' && <p className="page-subtitle">Your documents, organized intelligently.</p>}
              {page === 'documents' && <p className="page-subtitle">Everything you’ve uploaded, all in one place.</p>}
              {page === 'upload' && <p className="page-subtitle">Add files to your personal, on-device library.</p>}
              {page === 'search' && <p className="page-subtitle">Search filenames and text extracted from TXT files.</p>}
              {page === 'categories' && <p className="page-subtitle">Your files are sorted into helpful groups automatically.</p>}
              {page === 'settings' && <p className="page-subtitle">A few small things to make this space feel like yours.</p>}
            </div>
            {!['upload', 'settings', 'premium', 'checkout', 'payment', 'transactions'].includes(page) && <button className="button button-primary heading-action" type="button" onClick={() => { navigate('upload'); inputRef.current?.click() }}><Icon name="plus" size={17} /> Upload documents</button>}
          </div>

          {page === 'dashboard' && <Dashboard documents={documents} totalSize={totalSize} categoryCounts={categoryCounts} maxCategoryCount={maxCategoryCount} currentTime={currentTime} isLoading={isLoading} onUpload={() => { navigate('upload'); inputRef.current?.click() }} onShowDocuments={() => showDocuments()} onOpen={setSelectedDocument} />}
          {page === 'documents' && <DocumentsView documents={filteredDocuments} totalCount={documents.length} activeCategory={activeCategory} setActiveCategory={setActiveCategory} query={query} setQuery={setQuery} onOpen={setSelectedDocument} onDownload={downloadDocument} onDelete={deleteDocument} isLoading={isLoading} />}
          {page === 'upload' && <UploadView busy={busy} onChoose={() => inputRef.current?.click()} />}
          {page === 'search' && <SearchView query={query} setQuery={setQuery} documents={filteredDocuments} isLoading={isLoading} onOpen={setSelectedDocument} onDownload={downloadDocument} onDelete={deleteDocument} />}
          {page === 'categories' && <CategoriesView categoryCounts={categoryCounts} maxCount={maxCategoryCount} onSelect={showDocuments} />}
          {page === 'settings' && <SettingsView preferences={preferences} profile={profile} accountName={accountName} accountEmail={accountEmail} onChange={updatePreference} onSignOut={signOut} />}
          {page === 'premium' && <PremiumStorageView plans={STORAGE_PLANS} activePlan={activePlan} profile={profile} onChoosePlan={choosePlan} onViewTransactions={() => navigate('transactions')} />}
          {page === 'checkout' && (selectedPlan ? <CheckoutView plan={selectedPlan} busy={isCreatingTransaction} configured={isSupabaseConfigured} checkoutUrl={getLynkCheckoutUrl(selectedPlan.id, import.meta.env)} payerEmail={currentUser.email || ''} onBack={() => setPage('premium')} onConfirm={confirmCheckout} onSubmitConfirmation={confirmPayment} /> : <EmptyState icon="cloud" title="Choose a storage plan" description="Select a Premium Storage plan before checking out." action="View plans" onAction={() => setPage('premium')} />)}
          {page === 'payment' && (activeTransaction ? <PaymentView key={activeTransaction.id} transaction={activeTransaction} checkoutUrl={getLynkCheckoutUrl(activeTransaction.planId, import.meta.env)} configured={isSupabaseConfigured} onSubmitProof={submitPaymentProof} onViewTransactions={() => setPage('transactions')} /> : <EmptyState icon="file" title="Transaction not found" description="Choose a transaction from your history to view its payment details." action="View transactions" onAction={() => setPage('transactions')} />)}
          {page === 'transactions' && <TransactionsView transactions={transactions} loading={isTransactionsLoading} onViewTransaction={viewTransaction} onResubmit={retryTransaction} onBack={() => navigate('premium')} />}
          {selectedDocument && <DocumentDetails document={selectedDocument} onClose={() => setSelectedDocument(null)} onDownload={downloadDocument} onDelete={deleteDocument} />}
          {page === 'detail' && !selectedDocument && <EmptyState icon="file" title="No document selected" description="Choose a document from your library to see its details." action="Browse documents" onAction={() => showDocuments()} />}
        </div>
        <footer className="app-footer"><span>DocuMind <span>·</span> Your documents, organized intelligently.</span><span><Icon name="shield" size={14} /> Your files stay on this device</span></footer>
      </main>
      {menuOpen && <button type="button" className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      {toast && <div role="status" className={`toast toast-${toast.type}`}><span className="toast-icon"><Icon name={toast.type === 'success' ? 'check' : 'close'} size={17} /></span><span>{toast.text}</span><button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}><Icon name="close" size={16} /></button></div>}
    </div>
  )
}

function PublicHeader({ onOpenAuth, onViewPlans, onReturnHome, showNav = true }) {
  return <header className="public-header">
    <button className="brand public-brand" type="button" onClick={onReturnHome} aria-label="DocuMind home">
      <span className="brand-mark"><Icon name="fileText" size={21} strokeWidth={2} /></span>
      <span className="brand-name">docu<span>mind</span></span>
    </button>
    {showNav && <nav className="public-nav" aria-label="Main navigation">
      <a href="#features">Features</a>
      <button type="button" onClick={onViewPlans}>Pricing</button>
    </nav>}
    <div className="public-header-actions">
      <button className="public-login-link" type="button" onClick={() => onOpenAuth('login')}>Log in</button>
      <button className="button button-primary" type="button" onClick={() => onOpenAuth('register')}>Get started</button>
    </div>
  </header>
}

function PublicFooter({ onReturnHome, onViewPlans }) {
  return <footer className="public-footer">
    <button className="brand public-brand" type="button" onClick={onReturnHome}>
      <span className="brand-mark"><Icon name="fileText" size={19} strokeWidth={2} /></span>
      <span className="brand-name">docu<span>mind</span></span>
    </button>
    <span>Thoughtful organization for your documents.</span>
    <button type="button" onClick={onViewPlans}>View plans</button>
  </footer>
}

function LandingPage({ onChoosePlan, onOpenAuth, onViewPlans, onReturnHome }) {
  return <div className="public-page">
    <PublicHeader onOpenAuth={onOpenAuth} onViewPlans={onViewPlans} onReturnHome={onReturnHome} showNav={false} />
    <main>
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="public-eyebrow"><Icon name="spark" size={15} /> A calmer way to manage files</span>
          <h1>Your Documents,<br /><span>Organized Intelligently.</span></h1>
          <p>DocuMind is an AI-Powered Cloud File Organizer concept that helps you find, sort, and manage important documents in one thoughtful workspace.</p>
          <div className="landing-actions">
            <button className="button button-primary" type="button" onClick={() => onChoosePlan(STORAGE_PLANS[0])}>Get started <Icon name="chevron" size={16} /></button>
            <button className="button button-secondary" type="button" onClick={onViewPlans}>View plans</button>
          </div>
          <div className="landing-hero-note"><Icon name="shield" size={15} /> Browser demo · files stay on this device</div>
        </div>
        <div className="landing-hero-art" aria-hidden="true">
          <div className="landing-art-glow" />
          <div className="landing-art-card"><span className="landing-art-icon blue"><Icon name="pdf" size={24} /></span><span><strong>Research notes.pdf</strong><small>Academic · 2.4 MB</small></span><Icon name="check" size={18} /></div>
          <div className="landing-art-card second"><span className="landing-art-icon purple"><Icon name="word" size={24} /></span><span><strong>Project brief.docx</strong><small>Work · 840 KB</small></span><Icon name="check" size={18} /></div>
          <div className="landing-art-search"><Icon name="search" size={17} /><span>Find a document...</span><kbd>⌘ K</kbd></div>
          <span className="landing-art-spark"><Icon name="spark" size={22} /></span>
        </div>
      </section>

      <section className="public-section problem-section">
        <div className="section-heading"><span className="public-eyebrow">LESS CHAOS, MORE CLARITY</span><h2>Your files deserve<br />a better home.</h2><p>Important documents get buried across folders and devices. DocuMind brings a little order to the everyday.</p></div>
        <div className="problem-points"><article><span>01</span><div><h3>Stop hunting for files</h3><p>Search your library by document name and supported text content.</p></div></article><article><span>02</span><div><h3>Make organization effortless</h3><p>Keep your documents grouped into familiar categories.</p></div></article><article><span>03</span><div><h3>Know what you’re using</h3><p>See your local file usage and compare storage plan capacities.</p></div></article></div>
      </section>

      <section className="public-section feature-section" id="features">
        <div className="section-heading"><span className="public-eyebrow">A SPACE THAT WORKS FOR YOU</span><h2>Everything in its<br />right place.</h2><p>Simple tools to make a growing document library feel manageable.</p></div>
        <div className="public-feature-grid">
          <article><span className="public-feature-icon blue"><Icon name="folder" size={21} /></span><h3>Document Organizer</h3><p>Upload files, browse your library, and keep key document details close by.</p></article>
          <article><span className="public-feature-icon purple"><Icon name="search" size={21} /></span><h3>Smart Search</h3><p>Find documents by filename, category, and text extracted from TXT files.</p></article>
          <article><span className="public-feature-icon green"><Icon name="grid" size={21} /></span><h3>Categories</h3><p>Browse documents grouped into clear, useful categories.</p></article>
          <article><span className="public-feature-icon orange"><Icon name="cloud" size={21} /></span><h3>Storage Management</h3><p>Track browser storage usage and compare plans by capacity.</p></article>
        </div>
        <p className="public-disclaimer"><Icon name="shield" size={15} /> Product capabilities shown here are a frontend demo. AI services and cloud storage are not connected.</p>
      </section>

      <section className="public-section advantage-section">
        <div><span className="public-eyebrow">DESIGNED TO FEEL SIMPLE</span><h2>Less friction.<br /><span>More focus.</span></h2></div>
        <div className="advantage-list"><p><Icon name="check" size={17} /> Clean, distraction-free workspace</p><p><Icon name="check" size={17} /> Plans differ by storage capacity only</p><p><Icon name="check" size={17} /> Your local files remain in your browser</p><p><Icon name="check" size={17} /> No automatic Premium activation</p></div>
      </section>

      <section className="public-section landing-pricing" id="pricing">
        <div className="section-heading centered"><span className="public-eyebrow">PICK YOUR SPACE</span><h2>Room for every library.</h2><p>Every plan includes the same document management features. Only storage capacity changes.</p></div>
        <PricingGrid onChoosePlan={onChoosePlan} />
        <p className="public-disclaimer"><Icon name="shield" size={15} /> Paket berbayar dibayar melalui link produk Lynk.id; aktivasi dilakukan setelah Admin memverifikasi pembayaran.</p>
      </section>
    </main>
    <PublicFooter onReturnHome={onReturnHome} onViewPlans={onViewPlans} />
  </div>
}

function PlansPage({ onChoosePlan, onOpenAuth, onViewPlans, onReturnHome }) {
  return <div className="public-page public-plans-page">
    <PublicHeader onOpenAuth={onOpenAuth} onViewPlans={onViewPlans} onReturnHome={onReturnHome} />
    <main className="plans-main">
      <div className="section-heading centered"><span className="public-eyebrow">DOCUMIND PLANS</span><h1>Choose the space you need.</h1><p>Every plan includes the same document management features. Choose a capacity that fits your library.</p></div>
      <PricingGrid onChoosePlan={onChoosePlan} />
      <p className="public-disclaimer"><Icon name="shield" size={15} /> Paket berbayar dibayar melalui link produk Lynk.id; aktivasi dilakukan setelah Admin memverifikasi pembayaran.</p>
    </main>
    <PublicFooter onReturnHome={onReturnHome} onViewPlans={onViewPlans} />
  </div>
}

function PricingGrid({ onChoosePlan }) {
  return <div className="public-plan-grid">
    {STORAGE_PLANS.map((plan) => <article className={`public-plan-card${plan.id === 'pro' ? ' recommended' : ''}`} key={plan.id}>
      {plan.id === 'pro' && <span className="public-plan-tag">MOST SPACE</span>}
      <p className="public-plan-name">{plan.name}</p>
      <p className="public-plan-capacity">{plan.capacity}<span> GB</span></p>
      <p className="public-plan-price">{plan.price ? <>{formatCurrency(plan.price)}<span> / month</span></> : 'Free'}</p>
      <p className="public-plan-description">{plan.id === 'free' ? 'A simple place to get started.' : 'More room for your growing library.'}</p>
      <div className="public-plan-feature"><Icon name="check" size={16} /> {plan.capacity} GB storage</div>
      <div className="public-plan-feature"><Icon name="check" size={16} /> All document management features</div>
      <button className={`button ${plan.id === 'pro' ? 'button-primary' : 'button-secondary'}`} type="button" onClick={() => onChoosePlan(plan)}>{plan.price ? 'Choose plan' : 'Choose Free'}</button>
    </article>)}
  </div>
}

function ForgotPasswordPage({ onBackToLogin }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      if (!supabase) throw new Error('Supabase is not configured.')
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (resetError) throw resetError
      setSuccess('If an account exists for this email, you will receive a password reset link shortly.')
    } catch (resetError) {
      console.error('Could not request a password reset:', resetError)
      setError(getAuthErrorMessage(resetError))
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-page">
    <header className="auth-header">
      <span className="brand public-brand"><span className="brand-mark"><Icon name="fileText" size={21} strokeWidth={2} /></span><span className="brand-name">docu<span>mind</span></span></span>
      <button type="button" className="public-login-link" onClick={onBackToLogin}>Back to login</button>
    </header>
    <main className="auth-main">
      <section className="auth-card">
        <span className="auth-card-icon"><Icon name="shield" size={22} /></span>
        <p className="public-eyebrow">ACCOUNT RECOVERY</p>
        <h1>Forgot your password?</h1>
        <p className="auth-intro">Enter the email address associated with your account. We’ll send instructions if an account matches.</p>
        <form className="auth-form recovery-form" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && <p className="auth-success" role="status">{success}</p>}
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Send reset link'}</button>
        </form>
        <p className="auth-switch"><button type="button" onClick={onBackToLogin}>Return to login</button></p>
      </section>
    </main>
  </div>
}

function ResetPasswordPage({ hasSession, onUpdatePassword, onBackToLogin }) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setError('')

    if (!hasSession) {
      setError('This reset link is invalid or has expired. Request a new reset email and open its latest link.')
      return
    }
    if (password !== confirmation) {
      setError('The passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const result = await onUpdatePassword(password)
      if (!result.success) setError(result.message)
    } catch (resetError) {
      console.error('Could not complete the password reset:', resetError)
      setError('The password could not be updated. Request a new reset link and try again.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-page">
    <header className="auth-header">
      <span className="brand public-brand"><span className="brand-mark"><Icon name="fileText" size={21} strokeWidth={2} /></span><span className="brand-name">docu<span>mind</span></span></span>
      <button type="button" className="public-login-link" onClick={onBackToLogin}>Back to login</button>
    </header>
    <main className="auth-main">
      <section className="auth-card">
        <span className="auth-card-icon"><Icon name="shield" size={22} /></span>
        <p className="public-eyebrow">SECURE YOUR ACCOUNT</p>
        <h1>Set a new password</h1>
        <p className="auth-intro">Choose a new password for your DocuMind account.</p>
        <form className="auth-form recovery-form" onSubmit={submit}>
          <label>New password<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required disabled={!hasSession} /></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Enter your new password again" minLength={8} required disabled={!hasSession} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={busy || !hasSession}>{busy ? 'Updating…' : 'Update password'}</button>
        </form>
        {!hasSession && <p className="auth-error recovery-expired" role="status">Open the password reset link from your email to continue.</p>}
      </section>
    </main>
  </div>
}

function AuthPage({ mode, adminOnly = false, selectedPlan, notice, onClearNotice, onModeChange, onForgotPassword, onBack }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const isRegister = !adminOnly && mode === 'register'
  const plan = selectedPlan || STORAGE_PLANS[0]

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    setSuccess('')
    onClearNotice()
    try {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the project .env file.')
      }

      if (isRegister) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        })
        if (signUpError) throw signUpError

        if (data.user?.identities?.length === 0) {
          setError('An account with this email already exists. Log in instead.')
          return
        }

        if (!data.session) {
          setSuccess('Account created. Check your email for a confirmation link, then log in. Supabase creates the profile with the default user role and Free plan.')
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInError) throw signInError
      }
    } catch (submitError) {
      console.error('Supabase authentication failed:', submitError)
      const message = submitError.message?.toLowerCase() || ''
      if (message.includes('user already registered')) {
        setError('An account with this email already exists. Log in instead.')
      } else if (message.includes('password should be at least') || message.includes('weak password')) {
        setError('Choose a stronger password that meets the Supabase password requirements.')
      } else {
        setError(getAuthErrorMessage(submitError))
      }
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-page">
    <header className="auth-header">
      <span className="brand public-brand" aria-label={adminOnly ? 'DocuMind Admin' : 'DocuMind'}><span className="brand-mark"><Icon name="fileText" size={21} strokeWidth={2} /></span><span className="brand-name">docu<span>mind</span>{adminOnly && ' admin'}</span></span>
      {!adminOnly && <button type="button" className="public-login-link" onClick={onBack}>Back to plans</button>}
    </header>
    <main className="auth-main">
      <section className="auth-card">
        <span className="auth-card-icon"><Icon name={isRegister ? 'spark' : 'file'} size={22} /></span>
        <p className="public-eyebrow">{adminOnly ? 'ADMIN CONSOLE' : isRegister ? 'CREATE YOUR WORKSPACE' : 'WELCOME BACK'}</p>
        <h1>{isRegister ? 'Create your account' : adminOnly ? 'Admin sign in' : 'Log in to DocuMind'}</h1>
        <p className="auth-intro">{adminOnly ? 'Sign in with an account assigned the admin role.' : isRegister ? 'Create an account with Supabase Authentication.' : 'Sign in with your DocuMind email and password.'}</p>
        {!adminOnly && <div className="auth-selected-plan"><span>Your selected plan</span><strong>{plan.name} · {plan.capacity} GB</strong><small>{plan.price ? `${formatCurrency(plan.price)} / month · checkout follows sign-up` : 'Free · account starts with 5 GB'}</small></div>}
        <form className="auth-form" onSubmit={submit}>
          {isRegister && <label>Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" minLength={2} maxLength={60} required /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Your password'} minLength={isRegister ? 8 : undefined} required /></label>
          {!isRegister && <div className="auth-form-utility"><button className="auth-text-button" type="button" onClick={onForgotPassword}>Forgot Password?</button></div>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && <p className="auth-success" role="status">{success}</p>}
          {notice && <p className={adminOnly ? 'auth-error' : 'auth-success'} role={adminOnly ? 'alert' : 'status'}>{notice}</p>}
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
        </form>
        {!adminOnly && <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to DocuMind?'} <button type="button" onClick={() => { setError(''); setSuccess(''); onModeChange(isRegister ? 'login' : 'register') }}>{isRegister ? 'Log in' : 'Create account'}</button></p>}
        <p className="auth-local-note"><Icon name="shield" size={14} /> {adminOnly ? 'Access is verified against the protected Supabase profiles.role value.' : 'Supabase handles authentication and session persistence. New profiles receive the default user role.'}</p>
      </section>
    </main>
  </div>
}

function Dashboard({ documents, totalSize, categoryCounts, maxCategoryCount, currentTime, isLoading, onUpload, onShowDocuments, onOpen }) {
  const recent = documents.slice(0, 5)
  return <>
    <section className="welcome-banner">
      <div className="welcome-copy"><span className="welcome-chip"><Icon name="spark" size={14} /> YOUR PERSONAL LIBRARY</span><h2>Less searching.<br /><span>More doing.</span></h2><p>A calmer way to keep all your important files close at hand.</p><button className="button button-white" type="button" onClick={onUpload}><Icon name="upload" size={17} /> Add a document</button></div>
      <div className="welcome-illustration" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="float-file float-file-one"><Icon name="pdf" size={22} /></div><div className="float-file float-file-two"><Icon name="word" size={21} /></div><div className="float-file float-file-three"><Icon name="fileText" size={20} /></div><div className="hero-folder"><Icon name="folder" size={50} /></div><div className="hero-spark"><Icon name="spark" size={18} /></div></div>
    </section>
    <section className="stats-grid" aria-label="Library overview">
      <StatCard label="Total documents" value={isLoading ? '—' : documents.length} icon="file" color="blue" note="In your library" />
      <StatCard label="Categories" value={categoryCounts.filter((item) => item.count).length} icon="folder" color="purple" note="Automatically organized" />
      <StatCard label="Storage used" value={formatBytes(totalSize)} icon="cloud" color="green" note="Saved on this device" />
      <StatCard label="Recent uploads" value={documents.filter((item) => currentTime > 0 && currentTime - new Date(item.addedAt).getTime() < 7 * 86400000).length} icon="clock" color="orange" note="Added in the last 7 days" />
    </section>
    <section className="dashboard-lower">
      <div className="panel recent-panel"><div className="panel-heading"><div><h2>Recently added</h2><p>Your latest additions to the library</p></div><button className="text-button" type="button" onClick={onShowDocuments}>View all <Icon name="chevron" size={15} /></button></div>
        {isLoading ? <div className="loading-state">Loading your library…</div> : recent.length ? <DocumentTable documents={recent} onOpen={onOpen} compact /> : <EmptyState icon="file" title="Your library starts here" description="Upload your first document and it’ll show up here." action="Upload a document" onAction={onUpload} />}
      </div>
      <div className="panel categories-panel"><div className="panel-heading"><div><h2>Categories</h2><p>Your files, neatly sorted</p></div><span className="panel-icon"><Icon name="folder" size={17} /></span></div>
        <div className="category-bars">{categoryCounts.filter((item) => item.count || !documents.length).map((item) => <button key={item.name} type="button" className="category-bar-row" onClick={() => onShowDocuments(item.name)}><span className={`category-dot ${item.name.toLowerCase()}`} /><span className="category-bar-name">{item.name}</span><span className="bar-track"><i style={{ width: `${item.count ? Math.max(5, item.count / maxCategoryCount * 100) : 0}%` }} /></span><span className="category-bar-count">{item.count}</span></button>)}</div>
        {documents.length > 0 && <button type="button" className="browse-categories" onClick={() => onShowDocuments()}>Browse all documents <Icon name="chevron" size={15} /></button>}
      </div>
    </section>
  </>
}

function StatCard({ label, value, icon, color, note }) {
  return <article className="stat-card"><span className={`stat-icon ${color}`}><Icon name={icon} size={19} /></span><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></article>
}

function DocumentsView({ documents, totalCount, activeCategory, setActiveCategory, query, setQuery, onOpen, onDownload, onDelete, isLoading }) {
  return <section className="panel library-panel"><div className="library-toolbar"><div className="filter-tabs"><button type="button" className={activeCategory === 'All' ? 'filter-tab selected' : 'filter-tab'} onClick={() => setActiveCategory('All')}>All documents <span>{totalCount}</span></button>{CATEGORIES.map((category) => <button type="button" className={activeCategory === category ? 'filter-tab selected' : 'filter-tab'} key={category} onClick={() => setActiveCategory(category)}>{category}</button>)}</div><label className="table-search"><Icon name="search" size={17} /><input placeholder="Filter documents..." value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
    {isLoading ? <div className="loading-state">Loading your library…</div> : documents.length ? <DocumentTable documents={documents} onOpen={onOpen} onDownload={onDownload} onDelete={onDelete} /> : <EmptyState icon={query || activeCategory !== 'All' ? 'search' : 'file'} title={query || activeCategory !== 'All' ? 'No matching documents' : 'Nothing here yet'} description={query || activeCategory !== 'All' ? 'Try another search or choose a different category.' : 'Upload your first PDF, DOCX, or TXT file to get started.'} action={query || activeCategory !== 'All' ? 'Show all documents' : 'Upload a document'} onAction={query || activeCategory !== 'All' ? () => { setQuery(''); setActiveCategory('All') } : undefined} />}
    </section>
}

function DocumentTable({ documents, onOpen, onDownload, onDelete, compact = false }) {
  return <div className={`document-table-wrap${compact ? ' compact-table' : ''}`}><table className="document-table"><thead><tr><th>NAME</th><th>CATEGORY</th><th>DATE ADDED</th><th>SIZE</th><th><span className="visually-hidden">Actions</span></th></tr></thead><tbody>{documents.map((document) => <tr key={document.id}><td><button className="document-name-cell" type="button" onClick={() => onOpen(document)}><span className={`file-icon ${document.type.toLowerCase()}`}><Icon name={fileIcon(document.type)} size={19} /></span><span className="file-name-copy"><strong title={document.name}>{document.name}</strong><small>{document.type} document</small></span></button></td><td><span className={`category-pill ${document.category.toLowerCase()}`}><i />{document.category}</span></td><td className="muted-cell">{formatDate(document.addedAt)}</td><td className="muted-cell">{formatBytes(document.size)}</td><td><div className="row-actions"><button type="button" title="Download document" aria-label={`Download ${document.name}`} onClick={() => onDownload?.(document)}><Icon name="download" size={16} /></button><button type="button" title="Delete document" aria-label={`Delete ${document.name}`} onClick={() => onDelete?.(document)}><Icon name="trash" size={16} /></button><button type="button" title="View details" aria-label={`View ${document.name}`} onClick={() => onOpen(document)}><Icon name="chevron" size={16} /></button></div></td></tr>)}</tbody></table></div>
}

function UploadView({ busy, onChoose }) {
  return <div className="upload-layout"><section className="panel upload-panel"><div className="upload-dropzone"><div className="upload-icon"><Icon name="upload" size={27} /></div><h2>{busy ? 'Adding your files…' : 'Drop your files here'}</h2><p>Drag and drop files into this area, or choose them from your device.</p><button className="button button-primary" type="button" onClick={onChoose} disabled={busy}><Icon name="plus" size={17} /> Browse files</button><span className="file-size-note">Supports PDF, DOCX, and TXT</span></div></section><aside className="upload-side"><section className="panel upload-info-panel"><span className="upload-info-icon"><Icon name="spark" size={18} /></span><h3>Organized as you go</h3><p>We use simple keyword matching on filenames and TXT contents to suggest a category. No AI service or cloud account is used.</p></section><section className="panel upload-info-panel"><span className="upload-info-icon blue"><Icon name="shield" size={18} /></span><h3>Your files stay yours</h3><p>Documents are stored in this browser on this device using IndexedDB. They are never uploaded to a server.</p></section></aside></div>
}

function SearchView({ query, setQuery, documents, isLoading, onOpen, onDownload, onDelete }) {
  return <section className="search-page"><label className="search-hero-input"><Icon name="search" size={21} /><input autoFocus placeholder="Try a filename, category, or keyword…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>ENTER</kbd></label><div className="search-hints"><span><Icon name="spark" size={15} /> Search document names and TXT file contents</span><span>PDF and DOCX text extraction isn’t enabled yet</span></div><div className="search-results-heading"><h2>{query ? 'Search results' : 'Your documents'}</h2><span>{isLoading ? 'Loading…' : `${documents.length} ${documents.length === 1 ? 'result' : 'results'}`}</span></div>{documents.length ? <section className="panel search-results"><DocumentTable documents={documents} onOpen={onOpen} onDownload={onDownload} onDelete={onDelete} /></section> : <section className="panel search-empty"><EmptyState icon="search" title={query ? 'No results found' : 'Ready when you are'} description={query ? 'Try another keyword or search by a document name.' : 'Start typing to search your personal library.'} /></section>}</section>
}

function CategoriesView({ categoryCounts, maxCount, onSelect }) {
  const descriptions = { Academic: 'Class notes, research, and study materials', Business: 'Proposals, plans, and business documents', Finance: 'Invoices, receipts, and financial records', Personal: 'The important things in your personal life', Work: 'Projects, reports, and team documents', Others: 'Everything that doesn’t fit somewhere else' }
  return <div className="category-cards">{categoryCounts.map(({ name, count }) => <button className="category-card" key={name} type="button" onClick={() => onSelect(name)}><span className={`category-card-icon ${name.toLowerCase()}`}><Icon name="folder" size={21} /></span><span className="category-card-title">{name}</span><span className="category-card-description">{descriptions[name]}</span><span className="category-card-footer"><strong>{count} {count === 1 ? 'document' : 'documents'}</strong><span className="category-card-progress"><i style={{ width: `${count ? Math.max(7, count / maxCount * 100) : 0}%` }} /></span><Icon name="chevron" size={16} /></span></button>)}</div>
}

function LocalDemoNotice() {
  return <div className="local-demo-notice"><Icon name="shield" size={17} /><p>{isSupabaseConfigured
    ? <><strong>Payment review is protected.</strong> Orders and payment proofs are stored in Supabase. Premium activates only after an authorized Admin approves the payment. Your document files remain on this device.</>
    : <><strong>Checkout unavailable.</strong> Configure Supabase to save payment confirmations; no offline/local payment can activate Premium.</>}</p></div>
}

function PremiumStorageView({ plans, activePlan, profile, onChoosePlan, onViewTransactions }) {
  return <div className="premium-page">
    <LocalDemoNotice />
    <div className="current-plan-banner"><span>Current plan</span><strong>{activePlan.name} · {activePlan.capacity} GB</strong><small>{activePlan.id === 'free' ? 'Premium activates only after Admin approval of a submitted payment.' : `Subscription expires ${formatDate(profile?.subscription_expires_at)}.`}</small><button className="text-button" type="button" onClick={onViewTransactions}>View transaction history <Icon name="chevron" size={15} /></button></div>
    <div className="plan-grid">
      {plans.map((plan) => <article className={`plan-card${plan.id === 'pro' ? ' plan-card-featured' : ''}`} key={plan.id}>
        {plan.id === 'pro' && <span className="plan-featured-label">MORE STORAGE</span>}
        <p className="plan-name">{plan.name}</p>
        <p className="plan-capacity">{plan.capacity}<span> GB</span></p>
        <p className="plan-price">{plan.price ? <>{formatCurrency(plan.price)}<span> / month</span></> : 'Free'}</p>
        <div className="plan-divider" />
        <p className="plan-inclusion"><Icon name="check" size={15} /> {plan.capacity} GB storage capacity</p>
        {plan.id === activePlan.id
          ? <button className="button button-secondary plan-action" type="button" disabled>Current plan</button>
          : plan.price
          ? <button className={`button ${plan.id === 'pro' ? 'button-primary' : 'button-secondary'} plan-action`} type="button" onClick={() => onChoosePlan(plan)}>Upgrade</button>
          : <button className="button button-secondary plan-action" type="button" disabled>Free tier</button>}
      </article>)}
    </div>
    <p className="plan-footnote">All paid plans differ only by storage capacity. There is no automatic renewal. Premium activation and expiry require trusted backend verification.</p>
  </div>
}

function CheckoutView({ plan, busy, configured, checkoutUrl, payerEmail, onBack, onConfirm, onSubmitConfirmation }) {
  const [email, setEmail] = useState(payerEmail)
  const [reference, setReference] = useState('')
  const [proofFile, setProofFile] = useState(null)
  const [pendingTransaction, setPendingTransaction] = useState(null)
  const [error, setError] = useState('')

  async function createOrder() {
    if (busy) return
    if (!configured) {
      setError('Supabase belum siap. Order belum dapat disimpan.')
      return
    }
    if (!checkoutUrl) {
      setError('Link produk Lynk.id untuk paket ini belum dikonfigurasi.')
      return
    }

    setError('')
    const checkoutWindow = window.open('', '_blank')
    const transaction = await onConfirm()
    if (!transaction) {
      checkoutWindow?.close()
      return
    }
    setPendingTransaction(transaction)
    if (checkoutWindow) {
      checkoutWindow.opener = null
      checkoutWindow.location.replace(checkoutUrl)
    } else {
      window.location.href = checkoutUrl
    }
  }

  function submitConfirmation(event) {
    event.preventDefault()
    if (busy) return
    if (!configured) {
      setError('Supabase belum siap. Konfirmasi pembayaran belum dapat disimpan.')
      return
    }
    if (!checkoutUrl) {
      setError('Link produk Lynk.id untuk paket ini belum dikonfigurasi.')
      return
    }
    if (proofFile && !['image/png', 'image/jpeg', 'image/webp'].includes(proofFile.type)) {
      setError('Bukti pembayaran harus berupa PNG, JPG, atau WebP.')
      return
    }
    if (proofFile && proofFile.size > 5 * 1024 * 1024) {
      setError('Ukuran bukti pembayaran maksimal 5 MB.')
      return
    }

    setError('')
    onSubmitConfirmation(pendingTransaction, { email, reference, proofFile })
  }

  return <div className="checkout-layout">
    <section className="panel checkout-panel">
      <div className="panel-heading"><div><h2>Order summary</h2><p>Review your selected storage plan</p></div></div>
      <div className="checkout-plan"><span className="checkout-plan-icon"><Icon name="cloud" size={21} /></span><div><strong>{plan.name}</strong><small>{plan.capacity} GB storage capacity</small></div></div>
      <div className="checkout-line"><span>Plan price</span><strong>{formatCurrency(plan.price)} <small>/ month</small></strong></div>
      <div className="checkout-line"><span>Additional fees</span><strong>{formatCurrency(0)}</strong></div>
      <div className="checkout-total"><span>Total payment</span><strong>{formatCurrency(plan.price)}</strong></div>
      <p className="checkout-renewal-note">No automatic renewal. Paket aktif setelah Admin memverifikasi pembayaran Lynk.id.</p>
      {pendingTransaction
        ? <>
          <a className="button button-primary lynk-checkout-button" href={checkoutUrl} target="_blank" rel="noopener noreferrer">Buka Halaman Pembayaran QRIS</a>
          <form className="payment-confirmation-form" onSubmit={submitConfirmation}>
            <h3>Sudah menyelesaikan pembayaran?</h3>
            <label>Email pembeli Lynk.id
              <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={320} required />
            </label>
            <label>Referensi / ID transaksi Lynk.id
              <input value={reference} onChange={(event) => setReference(event.target.value)} maxLength={200} required placeholder="Masukkan ID transaksi dari Lynk.id" />
            </label>
            <label>Bukti pembayaran (opsional) <span>PNG, JPG, WebP · maks 5 MB</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { setProofFile(event.target.files?.[0] || null); setError('') }} />
            </label>
            {proofFile && <p className="proof-file-name">Dipilih: {proofFile.name}</p>}
            {error && <p className="proof-error" role="alert">{error}</p>}
            <div className="checkout-actions">
              <button className="button button-secondary" type="button" onClick={onBack}>Back to plans</button>
              <button className="button button-primary" type="submit" disabled={busy}>
                {busy ? 'Menyimpan konfirmasi…' : 'Saya Sudah Bayar'}
              </button>
            </div>
            <p className="proof-pending-note">Order sudah tersimpan di Supabase dengan status Pending. Admin akan mengecek referensi Lynk.id; paket belum aktif sampai pembayaran disetujui.</p>
          </form>
        </>
        : <div className="checkout-actions">
          <button className="button button-secondary" type="button" onClick={onBack}>Back to plans</button>
          <button className="button button-primary" type="button" onClick={createOrder} disabled={busy || !configured || !checkoutUrl}>
            {busy ? 'Menyimpan order…' : 'Confirm order'}
          </button>
          {error && <p className="proof-error" role="alert">{error}</p>}
        </div>}
    </section>
    <aside className="checkout-side"><LocalDemoNotice /><p>{checkoutUrl ? '1. Confirm order akan menyimpannya sebagai Pending dan membuka checkout Lynk.id. 2. Selesaikan pembayaran QRIS. 3. Kembali ke sini dan kirim email serta referensi pembayaran.' : 'Checkout tidak tersedia sampai link produk Lynk.id untuk paket ini dikonfigurasi.'}</p></aside>
  </div>
}

function PaymentView({ transaction, checkoutUrl, configured, onSubmitProof, onViewTransactions }) {
  const [selectedProof, setSelectedProof] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [proofError, setProofError] = useState('')

  async function submitProof(event) {
    event.preventDefault()
    if (!selectedProof || isSaving) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(selectedProof.type)) {
      setProofError('Choose a PNG, JPG, or WebP image.')
      return
    }
    if (selectedProof.size > 5 * 1024 * 1024) {
      setProofError('The proof image must be 5 MB or smaller.')
      return
    }

    setIsSaving(true)
    setProofError('')
    try {
      const saved = await onSubmitProof(selectedProof)
      if (saved) setSelectedProof(null)
    } catch (error) {
      console.error('Could not submit the local payment proof:', error)
      setProofError('The proof could not be saved in this browser. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return <div className="payment-layout">
    <section className="payment-main">
      <LocalDemoNotice />
      <div className="panel payment-panel">
        <div className="payment-heading"><div><p className="eyebrow">TRANSACTION {transaction.id.slice(0, 8).toUpperCase()}</p><h2>Lynk.id payment confirmation</h2></div><StatusBadge status={transaction.status} /></div>
        <div className="payment-amount"><span>Amount due</span><strong>{formatCurrency(transaction.amount)}</strong></div>
        {checkoutUrl && <a className="button button-secondary lynk-checkout-button" href={checkoutUrl} target="_blank" rel="noopener noreferrer">Buka link Lynk.id</a>}
        <div className="payment-instructions"><strong>Konfirmasi pembayaran</strong><ol><li>Email Lynk.id: <b>{transaction.paymentEmail || '—'}</b>.</li><li>Referensi transaksi: <b>{transaction.paymentReference || 'Belum dicatat'}</b>.</li><li>Admin memverifikasi data di dashboard Lynk.id sebelum mengaktifkan paket.</li></ol></div>
        <form className="proof-form" onSubmit={submitProof}>
          <label htmlFor="payment-proof">Bukti pembayaran tambahan (opsional) <span>PNG, JPG, or WebP · max 5 MB</span></label>
          <input id="payment-proof" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { setSelectedProof(event.target.files?.[0] || null); setProofError('') }} />
          {selectedProof && <p className="proof-file-name">Selected: {selectedProof.name}</p>}
          {transaction.proofName && <p className="proof-file-name">Previously submitted: {transaction.proofName}</p>}
          {proofError && <p className="proof-error" role="alert">{proofError}</p>}
          <button className="button button-primary" type="submit" disabled={!selectedProof || isSaving}>{isSaving ? 'Saving proof…' : transaction.proofName ? 'Submit new proof' : 'Submit payment proof'}</button>
          <p className="proof-pending-note"><strong>Payment awaits Admin verification.</strong> {configured ? 'Optional proof is stored in the private Supabase bucket; the Lynk.id reference remains the primary verification detail.' : 'Configure Supabase before submitting payment proof.'}</p>
        </form>
      </div>
    </section>
    <aside className="panel payment-summary">
      <h3>Order details</h3>
      <div><span>Plan</span><strong>{transaction.planName}</strong></div>
      <div><span>Capacity</span><strong>{transaction.capacity} GB</strong></div>
      <div><span>Lynk.id reference</span><strong>{transaction.paymentReference || '—'}</strong></div>
      <div><span>Total</span><strong>{formatCurrency(transaction.amount)}</strong></div>
      <div><span>Created</span><strong>{formatDate(transaction.createdAt)}</strong></div>
      <div><span>Status</span><StatusBadge status={transaction.status} /></div>
      <button className="button button-secondary" type="button" onClick={onViewTransactions}>View transaction history</button>
    </aside>
  </div>
}

function StatusBadge({ status }) {
  return <span className={`transaction-status status-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>
}

function TransactionsView({ transactions, loading, onViewTransaction, onResubmit, onBack }) {
  return <section className="transactions-page">
    <LocalDemoNotice />
    <button className="text-button transactions-back" type="button" onClick={onBack}><Icon name="chevron" size={15} /> Premium Storage</button>
    {loading
      ? <div className="panel loading-state">Loading transactions…</div>
      : transactions.length
        ? <div className="transaction-list">{transactions.map((transaction) => <article className="panel transaction-card" key={transaction.id}>
          <div className="transaction-card-heading"><div><strong>{transaction.planName}</strong><small>{transaction.capacity} GB storage · {formatDate(transaction.createdAt)}</small></div><StatusBadge status={getTransactionDisplayStatus(transaction.status, transaction.isServerManaged)} /></div>
          {transaction.status === 'Rejected' && transaction.rejectionReason && <p className="transaction-rejection-reason"><strong>Payment rejected:</strong> {transaction.rejectionReason}</p>}
          {transaction.paymentReference && <p className="transaction-local-note">Lynk.id reference: <strong>{transaction.paymentReference}</strong></p>}
          {!transaction.isServerManaged && <p className="transaction-local-note">This order is stored only in this browser and cannot be reviewed or activate Premium. Start a new order to submit it to Admin.</p>}
          <div className="transaction-card-footer"><span>{formatCurrency(transaction.amount)}</span>{transaction.proofName && <small>Proof submitted</small>}{transaction.status === 'Pending' && transaction.isServerManaged && <button className="button button-secondary" type="button" onClick={() => onViewTransaction(transaction)}>View payment</button>}{transaction.status === 'Rejected' && transaction.isServerManaged && <button className="button button-secondary" type="button" onClick={() => onResubmit(transaction)}>Submit new payment</button>}</div>
        </article>)}</div>
        : <div className="panel"><EmptyState icon="file" title="No transactions yet" description="Your confirmed checkout orders will appear here." /></div>}
  </section>
}

function getTransactionDisplayStatus(status, isServerManaged = false) {
  return isServerManaged ? status : 'Local only'
}

function SettingsView({ preferences, profile, accountName, accountEmail, onChange, onSignOut }) {
  return <div className="settings-layout"><section className="panel settings-panel"><div className="settings-section-heading"><span className="settings-icon"><Icon name="file" size={19} /></span><div><h2>Workspace</h2><p>Your Supabase account profile.</p></div></div><div className="account-info"><div><span>Full name</span><strong>{profile?.full_name || accountName}</strong></div><div><span>Email</span><strong>{accountEmail || 'Not available'}</strong></div><div><span>Role</span><strong>{profile?.role || 'Profile unavailable'}</strong></div></div><div className="settings-divider" /><label className="settings-field"><span>Workspace display name</span><input value={preferences.name} onChange={(event) => onChange('name', event.target.value)} placeholder="Your name" maxLength={40} /></label><div className="settings-divider" /><div className="settings-section-heading"><span className="settings-icon blue"><Icon name="grid" size={19} /></span><div><h2>Display</h2><p>Adjust how documents appear in your library.</p></div></div><label className="setting-toggle"><span><strong>Compact document list</strong><small>Show a denser list with less spacing.</small></span><input type="checkbox" checked={preferences.compact} onChange={(event) => onChange('compact', event.target.checked)} /><i /></label><div className="settings-divider" /><button className="button button-secondary" type="button" onClick={onSignOut}>Sign out</button></section><aside className="panel privacy-panel"><span className="privacy-badge"><Icon name="shield" size={20} /></span><h3>Supabase authentication</h3><p>Your account and persistent session are managed by Supabase. Documents remain in this browser using IndexedDB; cloud file storage is not connected.</p><div className="privacy-detail"><Icon name="check" size={15} /> Authenticated account</div><div className="privacy-detail"><Icon name="check" size={15} /> Files stay on this device</div><div className="privacy-detail"><Icon name="check" size={15} /> No third-party AI processing</div></aside></div>
}

function EmptyState({ icon, title, description, action, onAction }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={25} /></span><h3>{title}</h3><p>{description}</p>{action && onAction && <button className="button button-secondary" type="button" onClick={onAction}>{action}</button>}</div>
}

function DocumentDetails({ document, onClose, onDownload, onDelete }) {
  return <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><div className="detail-modal-top"><span className={`file-icon large ${document.type.toLowerCase()}`}><Icon name={fileIcon(document.type)} size={23} /></span><button type="button" className="icon-button" aria-label="Close document details" onClick={onClose}><Icon name="close" /></button></div><p className="eyebrow">DOCUMENT DETAILS</p><h2 id="detail-title">{document.name}</h2><span className={`category-pill ${document.category.toLowerCase()}`}><i />{document.category}</span><div className="detail-properties"><div><span>File type</span><strong>{document.type}</strong></div><div><span>File size</span><strong>{formatBytes(document.size)}</strong></div><div><span>Added</span><strong>{formatDate(document.addedAt)}</strong></div><div><span>Storage</span><strong>On this device</strong></div></div>{document.content && <div className="text-preview"><span>TEXT PREVIEW</span><p>{document.content.slice(0, 1000)}{document.content.length > 1000 ? '…' : ''}</p></div>}<div className="detail-actions"><button className="button button-primary" type="button" onClick={() => onDownload(document)}><Icon name="download" size={17} /> Download file</button><button className="button button-danger" type="button" onClick={() => onDelete(document)}><Icon name="trash" size={17} /> Delete</button></div></section></div>
}

export default App
