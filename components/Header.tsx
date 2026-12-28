'use client'

import {
  Search, X, LogIn, LogOut, Settings, Download,
  Star, History, ChevronDown, Loader2, ArrowUpRight,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import Link from 'next/link'
import useAuth from '@/lib/useAuth'
import { useAuthActions } from '@/lib/useAuthActions'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import type { AnimeItem } from '@/lib/types'
import LoginModal from './LoginModal'

interface LiveSearchItem {
  title: string
  slug: string
  poster: string
  kind: 'anime' | 'comic'
  meta?: string
}

interface HeaderProps {
  activeTab: string
  onTabChange: (tab: string) => void
  hideOnScroll?: boolean
}

const NAV_LINKS = [
  { id: 'home', label: 'Anime' },
  { id: 'schedule', label: 'Jadwal' },
  { id: 'comic', label: 'Komik' },
  { id: 'favorites', label: 'Favorit' },
  { id: 'watchhistory', label: 'Riwayat' },
]

export default function Header({ activeTab, onTabChange, hideOnScroll = false }: HeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const urlQuery = searchParams?.get('q') ?? ''
  const { user } = useAuth()
  const { busy, loginWith, logout } = useAuthActions(user)

  const [draftQuery, setDraftQuery] = useState<string | null>(null)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [liveResults, setLiveResults] = useState<LiveSearchItem[]>([])
  const [liveLoading, setLiveLoading] = useState(false)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrollHidden, setScrollHidden] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const desktopSearchRef = useRef<HTMLDivElement>(null)
  const lastScrollYRef = useRef(0)

  const inputValue = draftQuery !== null ? draftQuery : urlQuery

  // Debounced live search list (+ syncs /search page when already on /search)
  useEffect(() => {
    const trimmed = inputValue.trim()
    if (trimmed.length < 2) return

    let cancelled = false
    const timer = setTimeout(async () => {
      if (pathname === '/search' && draftQuery !== null) {
        router.replace(`/search?q=${encodeURIComponent(trimmed)}`, { scroll: false })
      }

      setLiveLoading(true)
      const [otaku, komiku] = await Promise.allSettled([
        fetchJson<{ result: AnimeItem[] }>(API.otakudesu.search(trimmed)),
        fetchJson<{
          result: Array<{
            title: string
            link: string
            thumb?: string
            thumbnail?: string
            type?: string
            latest_chapter?: string
            slug?: string
          }>
        }>(API.komiku.search(trimmed)),
      ])

      if (cancelled) return

      const animeItems: LiveSearchItem[] =
        otaku.status === 'fulfilled'
          ? (otaku.value?.result ?? []).slice(0, 5).map((a) => ({
              title: a.title,
              slug: a.slug,
              poster: a.poster || '/placeholder.svg',
              kind: 'anime' as const,
              meta: a.current_episode || a.total_episode || 'Anime',
            }))
          : []

      const comicItems: LiveSearchItem[] =
        komiku.status === 'fulfilled'
          ? (komiku.value?.result ?? []).slice(0, 5).map((c) => {
              const rawSlug = c.slug || (c.link ? c.link.split('/').filter(Boolean).pop() : '') || ''
              return {
                title: c.title,
                slug: rawSlug,
                poster: c.thumbnail || c.thumb || '/placeholder.svg',
                kind: 'comic' as const,
                meta: c.latest_chapter || c.type || 'Komik',
              }
            }).filter((c) => Boolean(c.slug))
          : []

      setLiveResults([...animeItems, ...comicItems])
      setLiveLoading(false)
    }, 350)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [inputValue, draftQuery, pathname, router])

  const trimmedQuery = inputValue.trim()
  const showDesktopLiveList = searchFocused && trimmedQuery.length >= 2 && pathname !== '/search'
  const showMobileLiveList = mobileSearchOpen && trimmedQuery.length >= 2

  useEffect(() => {
    if (!hideOnScroll) return
    lastScrollYRef.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastScrollYRef.current
      if (y <= 48) {
        setScrollHidden(false)
      } else if (delta > 6) {
        setScrollHidden(true)
      } else if (delta < -6) {
        setScrollHidden(false)
      }
      lastScrollYRef.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [hideOnScroll])

  const isHidden = hideOnScroll && scrollHidden && !mobileSearchOpen && !userMenuOpen && !loginModalOpen

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuOpen && userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
      if (searchFocused && desktopSearchRef.current && !desktopSearchRef.current.contains(e.target as Node)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [userMenuOpen, searchFocused])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = inputValue.trim()
    if (q) {
      setDraftQuery(null)
      setSearchFocused(false)
      router.push(`/search?q=${encodeURIComponent(q)}`)
      setMobileSearchOpen(false)
    }
  }

  const handlePickLiveItem = (item: LiveSearchItem) => {
    setSearchFocused(false)
    setMobileSearchOpen(false)
    router.push(item.kind === 'anime' ? `/anime/${item.slug}` : `/comic/${item.slug}`)
  }

  const renderLiveDropdown = () => (
    <div className="bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 shadow-2xl overflow-hidden">
      {liveLoading ? (
        <div className="flex items-center justify-center gap-2 py-6 text-xs uppercase tracking-[0.14em] text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-red-600" />
          <span>Mencari...</span>
        </div>
      ) : liveResults.length === 0 ? (
        <div className="py-5 px-4 text-center text-xs uppercase tracking-[0.12em] text-zinc-400">
          Tidak ada hasil untuk &quot;{trimmedQuery}&quot;
        </div>
      ) : (
        <>
          <div className="max-h-80 overflow-y-auto custom-scroll divide-y divide-zinc-200 dark:divide-zinc-800">
            {liveResults.map((item, idx) => (
              <button
                key={`${item.kind}-${item.slug}-${idx}`}
                type="button"
                onClick={() => handlePickLiveItem(item)}
                className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <img
                  src={item.poster}
                  alt={item.title}
                  onError={(e) => { e.currentTarget.src = '/placeholder.svg' }}
                  className="w-9 h-12 object-cover border border-zinc-300 dark:border-zinc-800 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className={`px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white ${
                        item.kind === 'anime' ? 'bg-red-600' : 'bg-zinc-900 dark:bg-zinc-700'
                      }`}
                    >
                      {item.kind === 'anime' ? 'Anime' : 'Komik'}
                    </span>
                    {item.meta && (
                      <span className="text-[10px] text-zinc-400 truncate">{item.meta}</span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-zinc-950 dark:text-white truncate">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchFocused(false)
              setMobileSearchOpen(false)
              router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`)
            }}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-300 dark:border-zinc-800 text-[11px] font-bold uppercase tracking-[0.14em] text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
          >
            <span>Lihat Semua Hasil</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </>
      )}
    </div>
  )

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-16 bg-[#f7f7f5]/95 dark:bg-[#0c0c0c]/95 backdrop-blur-sm border-b border-zinc-300 dark:border-zinc-800 transition-transform duration-300 ease-out ${
          isHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        {/* Mobile search overlay + live debounced list */}
        {mobileSearchOpen && (
          <div className="md:hidden absolute inset-x-0 top-0 z-50 bg-[#f7f7f5] dark:bg-[#0c0c0c] border-b border-zinc-300 dark:border-zinc-800">
            <div className="h-16 flex items-center px-4 gap-2">
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    autoFocus
                    type="search"
                    placeholder="Cari anime atau komik..."
                    value={inputValue}
                    onChange={(e) => {
                      setDraftQuery(e.target.value)
                      if (e.target.value.trim().length < 2) setLiveResults([])
                    }}
                    className="w-full pl-9 pr-9 py-2 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-700 rounded-none text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-red-600 text-sm"
                  />
                  {inputValue && (
                    <button
                      type="button"
                      onClick={() => { setDraftQuery(''); setLiveResults([]) }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>
              <button
                onClick={() => setMobileSearchOpen(false)}
                className="shrink-0 px-3 py-2 border border-zinc-300 dark:border-zinc-700 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
              >
                Tutup
              </button>
            </div>
            {showMobileLiveList && (
              <div className="px-4 pb-3">{renderLiveDropdown()}</div>
            )}
          </div>
        )}

        <div className="max-w-[1400px] mx-auto flex items-center justify-between h-full px-4 md:px-10 gap-4">
          {/* Left: Typographic Swiss Brand (no logo) + Desktop Nav */}
          <div className="flex items-center gap-8 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <span className="inline-block w-2 h-5 bg-red-600" aria-hidden="true" />
              <span className="text-lg md:text-xl font-black tracking-tight text-zinc-950 dark:text-white">
                Nex<span className="text-red-600">Nime</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center h-16">
              {NAV_LINKS.map((item) => {
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`relative h-full px-3.5 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer flex items-center border-b-2 ${
                      isActive
                        ? 'border-red-600 text-zinc-950 dark:text-white font-bold'
                        : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white font-semibold'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Right: Search + Tools + Auth */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div ref={desktopSearchRef} className="hidden md:block relative w-56 lg:w-64">
              <form onSubmit={handleSearch}>
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="search"
                    placeholder="Cari judul..."
                    value={inputValue}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setDraftQuery(e.target.value)
                      setSearchFocused(true)
                      if (e.target.value.trim().length < 2) setLiveResults([])
                    }}
                    className="w-full pl-9 pr-8 py-1.5 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 rounded-none text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-red-600 text-xs transition-colors"
                  />
                  {inputValue && (
                    <button
                      type="button"
                      onClick={() => { setDraftQuery(''); setLiveResults([]) }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </form>
              {showDesktopLiveList && (
                <div className="absolute right-0 top-full mt-2 w-80 z-50">
                  {renderLiveDropdown()}
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileSearchOpen(true)}
              className="md:hidden p-2 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] text-zinc-700 dark:text-zinc-300"
              aria-label="Open search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={() => onTabChange('download')}
              className={`hidden md:flex p-2 border transition-colors cursor-pointer ${
                activeTab === 'download'
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] text-zinc-600 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-white'
              }`}
              title="Downloader"
              aria-label="Downloader"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => onTabChange('settings')}
              className={`hidden md:flex p-2 border transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] text-zinc-600 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-white'
              }`}
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 p-1 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] hover:border-zinc-900 dark:hover:border-white transition-colors cursor-pointer"
                >
                  <img
                    src={user.photoURL || '/default-avatar.svg'}
                    alt="avatar"
                    onError={(e) => { e.currentTarget.src = '/default-avatar.svg' }}
                    className="w-7 h-7 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <ChevronDown className={`hidden sm:block w-3.5 h-3.5 text-zinc-400 mr-1 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 shadow-2xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
                      <p className="text-xs font-bold uppercase tracking-wider truncate text-zinc-950 dark:text-white">{user.displayName}</p>
                      <p className="text-[11px] text-zinc-500 truncate mt-0.5">{user.email}</p>
                    </div>
                    <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      <button
                        onClick={() => { onTabChange('favorites'); setUserMenuOpen(false) }}
                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5 text-red-600" /> Favorit
                      </button>
                      <button
                        onClick={() => { onTabChange('watchhistory'); setUserMenuOpen(false) }}
                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5 text-zinc-400" /> Riwayat
                      </button>
                      <button
                        onClick={() => { onTabChange('download'); setUserMenuOpen(false) }}
                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-zinc-400" /> Downloader
                      </button>
                      <button
                        onClick={() => { onTabChange('settings'); setUserMenuOpen(false) }}
                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-zinc-400" /> Settings
                      </button>
                      <button
                        onClick={() => { logout(); setUserMenuOpen(false) }}
                        disabled={busy}
                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Keluar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setLoginModalOpen(true)}
                disabled={busy}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <LoginModal
        open={loginModalOpen}
        busy={busy}
        onClose={() => setLoginModalOpen(false)}
        onLoginGoogle={() => { loginWith('google'); setLoginModalOpen(false) }}
        onLoginGithub={() => { loginWith('github'); setLoginModalOpen(false) }}
      />
    </>
  )
}
