import { useEffect, useMemo, useRef, useState } from 'react'
import { getDocuments, removeDocument, saveDocument } from './lib/storage'
import './App.css'

const CATEGORIES = ['Academic', 'Business', 'Finance', 'Personal', 'Work', 'Others']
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
  { id: 'search', label: 'Smart search', icon: 'search' },
  { id: 'categories', label: 'Categories', icon: 'folder' },
]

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

function formatDate(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function fileIcon(type) {
  return type === 'PDF' ? 'pdf' : type === 'DOCX' ? 'word' : 'fileText'
}

function App() {
  const [documents, setDocuments] = useState([])
  const [page, setPage] = useState('dashboard')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState(null)
  const [busy, setBusy] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(0)
  const [storageQuota, setStorageQuota] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [preferences, setPreferences] = useState(() => {
    try {
      return { name: localStorage.getItem('documind-name') || 'My Library', compact: localStorage.getItem('documind-compact') === 'true' }
    } catch {
      return { name: 'My Library', compact: false }
    }
  })
  const inputRef = useRef(null)
  const searchInputRef = useRef(null)
  const dragDepth = useRef(0)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    let active = true
    if (!navigator.storage?.estimate) return undefined

    navigator.storage.estimate()
      .then(({ quota }) => {
        if (active && quota) setStorageQuota(quota)
      })
      .catch((error) => console.error('Could not estimate browser storage:', error))

    return () => { active = false }
  }, [documents.length])

  useEffect(() => {
    let active = true
    getDocuments()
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
  }, [])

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

  function navigate(target) {
    setPage(target)
    setMenuOpen(false)
    if (target !== 'documents' && target !== 'categories') setActiveCategory('All')
    if (target !== 'search') setQuery('')
    setSelectedDocument(null)
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length) return
    const supported = files.filter((file) => /\.(pdf|docx|txt)$/i.test(file.name))
    const unsupportedCount = files.length - supported.length
    if (!supported.length) {
      setToast({ type: 'error', text: 'Choose a PDF, DOCX, or TXT file to upload.' })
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
          id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          type: fileType(file.name),
          category: categorize(`${file.name} ${content}`),
          size: file.size,
          addedAt: new Date().toISOString(),
          content,
          file,
        }
        await saveDocument(document)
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
      await removeDocument(document.id)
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
      localStorage.setItem(key === 'name' ? 'documind-name' : 'documind-compact', String(value))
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

  const titleMap = {
    dashboard: ['Good morning,', 'Your workspace'],
    documents: ['Your library', 'My documents'],
    upload: ['Add to your library', 'Upload documents'],
    search: ['Find what you need', 'Smart search'],
    categories: ['A place for everything', 'Categories'],
    settings: ['Make it yours', 'Settings'],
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
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy"><strong>Local library</strong><small>Saved on this device</small></span>
        </div>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button type="button" key={item.id} className={`nav-item${page === item.id || (page === 'detail' && item.id === 'documents') ? ' active' : ''}`} onClick={() => item.id === 'upload' ? (navigate('upload'), inputRef.current?.click()) : navigate(item.id)}>
              <Icon name={item.icon} size={19} /><span>{item.label}</span>
              {item.id === 'documents' && documents.length > 0 && <span className="nav-count">{documents.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-category-heading"><p className="sidebar-label">YOUR CATEGORIES</p><button type="button" aria-label="View all categories" onClick={() => navigate('categories')}><Icon name="plus" size={16} /></button></div>
        <div className="sidebar-categories">
          {categoryCounts.map(({ name, count }) => <button key={name} type="button" className={`category-link${activeCategory === name && page === 'documents' ? ' selected' : ''}`} onClick={() => showDocuments(name)}><span className={`category-dot ${name.toLowerCase()}`} /><span>{name}</span><small>{count}</small></button>)}
        </div>
        <div className="sidebar-spacer" />
        <div className="storage-card">
          <div className="storage-heading"><Icon name="cloud" size={17} /><span>Local storage</span>          <span className="storage-percent">{storagePercent === null ? '—' : `${Math.round(storagePercent)}%`}</span></div>
          <div className="storage-track"><span style={{ width: `${storagePercent === null ? 0 : Math.min(100, Math.max(totalSize ? 0.5 : 0, storagePercent))}%` }} /></div>
          <p>{formatBytes(totalSize)} used <span>· stored on this device</span></p>
        </div>
        <button className={`nav-item settings-link${page === 'settings' ? ' active' : ''}`} type="button" onClick={() => navigate('settings')}><Icon name="settings" size={19} /><span>Settings</span></button>
        <button className="profile-button" type="button" onClick={() => navigate('settings')}><span className="profile-avatar">{preferences.name.trim().charAt(0).toUpperCase() || 'A'}</span>        <span className="profile-copy"><strong>{preferences.name}</strong><small>Local workspace</small></span></button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu icon-button" aria-label="Open navigation menu" onClick={() => setMenuOpen((open) => !open)}><Icon name="menu" /></button>
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={15} /><strong>{page === 'detail' ? 'Document details' : titleMap[page]?.[1] || 'Dashboard'}</strong></div>
          <div className="topbar-actions">
            <label className="top-search"><Icon name="search" size={17} /><input ref={searchInputRef} aria-label="Search your documents" placeholder="Search anything..." value={page === 'search' ? query : ''} onChange={(event) => openSearch(event.target.value)} onFocus={() => { if (page !== 'search') openSearch() }} /><kbd>⌘ K</kbd></label>
            <button type="button" className="icon-button notification-button" aria-label="Notifications" onClick={() => setToast({ type: 'success', text: 'You’re all caught up — there are no new notifications.' })}><Icon name="bell" size={19} /></button>
            <button type="button" className="top-avatar" onClick={() => navigate('settings')} aria-label="Open account settings">{preferences.name.trim().charAt(0).toUpperCase() || 'A'}</button>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div><p className="eyebrow">{titleMap[page]?.[1] || 'Document details'}</p><h1>{page === 'dashboard' ? <>{titleMap.dashboard[0]} <span>{preferences.name === 'My Library' ? 'there' : preferences.name.split(' ')[0]} <span className="wave">✦</span></span></> : page === 'detail' ? 'Document details' : titleMap[page]?.[0]}</h1>
              {page === 'dashboard' && <p className="page-subtitle">Your documents, organized intelligently.</p>}
              {page === 'documents' && <p className="page-subtitle">Everything you’ve uploaded, all in one place.</p>}
              {page === 'upload' && <p className="page-subtitle">Add files to your personal, on-device library.</p>}
              {page === 'search' && <p className="page-subtitle">Search filenames and text extracted from TXT files.</p>}
              {page === 'categories' && <p className="page-subtitle">Your files are sorted into helpful groups automatically.</p>}
              {page === 'settings' && <p className="page-subtitle">A few small things to make this space feel like yours.</p>}
            </div>
            {page !== 'upload' && page !== 'settings' && <button className="button button-primary heading-action" type="button" onClick={() => { navigate('upload'); inputRef.current?.click() }}><Icon name="plus" size={17} /> Upload documents</button>}
          </div>

          {page === 'dashboard' && <Dashboard documents={documents} totalSize={totalSize} categoryCounts={categoryCounts} maxCategoryCount={maxCategoryCount} currentTime={currentTime} isLoading={isLoading} onUpload={() => { navigate('upload'); inputRef.current?.click() }} onShowDocuments={() => showDocuments()} onOpen={setSelectedDocument} />}
          {page === 'documents' && <DocumentsView documents={filteredDocuments} totalCount={documents.length} activeCategory={activeCategory} setActiveCategory={setActiveCategory} query={query} setQuery={setQuery} onOpen={setSelectedDocument} onDownload={downloadDocument} onDelete={deleteDocument} isLoading={isLoading} />}
          {page === 'upload' && <UploadView busy={busy} onChoose={() => inputRef.current?.click()} />}
          {page === 'search' && <SearchView query={query} setQuery={setQuery} documents={filteredDocuments} isLoading={isLoading} onOpen={setSelectedDocument} onDownload={downloadDocument} onDelete={deleteDocument} />}
          {page === 'categories' && <CategoriesView categoryCounts={categoryCounts} maxCount={maxCategoryCount} onSelect={showDocuments} />}
          {page === 'settings' && <SettingsView preferences={preferences} onChange={updatePreference} />}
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

function SettingsView({ preferences, onChange }) {
  return <div className="settings-layout"><section className="panel settings-panel"><div className="settings-section-heading"><span className="settings-icon"><Icon name="file" size={19} /></span><div><h2>Profile</h2><p>Just a name for your personal workspace.</p></div></div><label className="settings-field"><span>Display name</span><input value={preferences.name} onChange={(event) => onChange('name', event.target.value)} placeholder="Your name" maxLength={40} /></label><div className="settings-divider" /><div className="settings-section-heading"><span className="settings-icon blue"><Icon name="grid" size={19} /></span><div><h2>Display</h2><p>Adjust how documents appear in your library.</p></div></div><label className="setting-toggle"><span><strong>Compact document list</strong><small>Show a denser list with less spacing.</small></span><input type="checkbox" checked={preferences.compact} onChange={(event) => onChange('compact', event.target.checked)} /><i /></label></section><aside className="panel privacy-panel"><span className="privacy-badge"><Icon name="shield" size={20} /></span><h3>Private by design</h3><p>DocuMind runs in your browser. Your files stay in local browser storage on this device — there’s no account, server, or cloud sync.</p><div className="privacy-detail"><Icon name="check" size={15} /> Saved to this device</div><div className="privacy-detail"><Icon name="check" size={15} /> No third-party AI processing</div></aside></div>
}

function EmptyState({ icon, title, description, action, onAction }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={25} /></span><h3>{title}</h3><p>{description}</p>{action && onAction && <button className="button button-secondary" type="button" onClick={onAction}>{action}</button>}</div>
}

function DocumentDetails({ document, onClose, onDownload, onDelete }) {
  return <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><div className="detail-modal-top"><span className={`file-icon large ${document.type.toLowerCase()}`}><Icon name={fileIcon(document.type)} size={23} /></span><button type="button" className="icon-button" aria-label="Close document details" onClick={onClose}><Icon name="close" /></button></div><p className="eyebrow">DOCUMENT DETAILS</p><h2 id="detail-title">{document.name}</h2><span className={`category-pill ${document.category.toLowerCase()}`}><i />{document.category}</span><div className="detail-properties"><div><span>File type</span><strong>{document.type}</strong></div><div><span>File size</span><strong>{formatBytes(document.size)}</strong></div><div><span>Added</span><strong>{formatDate(document.addedAt)}</strong></div><div><span>Storage</span><strong>On this device</strong></div></div>{document.content && <div className="text-preview"><span>TEXT PREVIEW</span><p>{document.content.slice(0, 1000)}{document.content.length > 1000 ? '…' : ''}</p></div>}<div className="detail-actions"><button className="button button-primary" type="button" onClick={() => onDownload(document)}><Icon name="download" size={17} /> Download file</button><button className="button button-danger" type="button" onClick={() => onDelete(document)}><Icon name="trash" size={17} /> Delete</button></div></section></div>
}

export default App
