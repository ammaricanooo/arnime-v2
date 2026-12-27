'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { Loader2, ChevronDown, Filter, Dices } from 'lucide-react'
import { useRouter } from 'next/navigation'
import ComicContentGrid from '@/components/ComicContentGrid'
import HeroSlider, { type SliderItem } from '@/components/HeroSlider'
import MediaRow from '@/components/MediaRow'
import { db } from '@/lib/firebase'
import { doc, setDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore'
import useAuth from '@/lib/useAuth'
import { API } from '@/lib/constants'
import type { Comic } from '@/lib/types'
import Swal from 'sweetalert2'

const TYPE_OPTIONS = [
  { id: 'latest', label: 'Terbaru' },
  { id: 'hot', label: 'Populer' },
  { id: 'manhwa', label: 'Manhwa' },
  { id: 'manga', label: 'Manga' },
  { id: 'manhua', label: 'Manhua' },
]

function ComicPageSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="w-full mb-10 border border-zinc-300 dark:border-zinc-800 bg-zinc-200 dark:bg-[#141414] h-[340px] md:h-[420px]" />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-300 dark:border-zinc-800 pb-4 mb-6">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-7 w-56 bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-9 w-44 bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="bg-zinc-200 dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800">
            <div className="aspect-3/4 bg-zinc-300/70 dark:bg-zinc-900" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ComicHomePage() {
  const router = useRouter()
  const { user } = useAuth()

  const [selectedType, setSelectedType] = useState('latest')
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null)
  const [genresList, setGenresList] = useState<string[]>([])
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false)
  const [randomLoading, setRandomLoading] = useState(false)

  const [comics, setComics] = useState<Comic[]>([])
  const [sliderItems, setSliderItems] = useState<SliderItem[]>([])
  const [page, setPage] = useState(1)
  const [initialLoad, setInitialLoad] = useState(true)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [likedComics, setLikedComics] = useState<string[]>([])
  const observerRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    getDocs(query(collection(db, 'bookmarks'), where('userId', '==', user.uid), where('type', '==', 'comic')))
      .then((snap) => {
        if (!cancelled) setLikedComics(snap.docs.map((d) => String(d.data().slug ?? '')))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user])

  const effectiveLikedComics = user ? likedComics : []

  useEffect(() => {
    fetch(API.komiku.genres)
      .then((r) => r.json())
      .then((j) => {
        if (j.success && Array.isArray(j.result)) {
          setGenresList(j.result)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFilterDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const fetchComics = useCallback(
    async (reset = false, currentPage = 1) => {
      setLoading(true)
      try {
        let url = ''
        if (selectedGenre) {
          url = API.komiku.genre(selectedGenre, currentPage)
        } else if (selectedType === 'latest') {
          url = API.komiku.latest(currentPage)
        } else if (selectedType === 'hot') {
          url = API.komiku.hot(currentPage)
        } else {
          url = API.komiku.type(selectedType as 'manga' | 'manhwa' | 'manhua', currentPage)
        }

        const res = await fetch(url)
        const json = await res.json()

        if (json.success && Array.isArray(json.result)) {
          const results: Comic[] = json.result
          if (reset) {
            setComics(results)
            if (!selectedGenre) {
              const picks = results.slice(0, 6).map<SliderItem>((c) => ({
                slug: c.slug || (c.link.split('/').filter(Boolean).pop() ?? ''),
                title: c.title,
                poster: c.image || c.thumb || c.thumbnail || '/placeholder.svg',
                badge: c.latest_chapter || c.latestChapter || c.update || c.type,
                subtitle: c.genre || c.description,
                type: 'comic',
              }))
              setSliderItems(picks)
            }
          } else {
            setComics((prev) => [...prev, ...results])
          }
          setHasMore(results.length > 0)
        } else {
          setHasMore(false)
        }
      } catch {
        setHasMore(false)
      } finally {
        setLoading(false)
        setInitialLoad(false)
      }
    },
    [selectedType, selectedGenre]
  )

  useEffect(() => {
    setPage(1)
    setComics([])
    setHasMore(true)
    setInitialLoad(true)
    void fetchComics(true, 1)
  }, [selectedType, selectedGenre, fetchComics])

  useEffect(() => {
    if (page === 1) return
    void fetchComics(false, page)
  }, [page, fetchComics])

  useEffect(() => {
    const el = observerRef.current
    if (!el || !hasMore || loading) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setPage((p) => p + 1)
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loading])

  const handleLike = async (slug: string) => {
    if (!user) {
      Swal.fire({ icon: 'error', title: 'Login required', text: 'Masuk akun untuk menyimpan favorit.' })
      return
    }
    const isLiked = effectiveLikedComics.includes(slug)
    const ref = doc(db, 'bookmarks', `${user.uid}_${slug}`)
    try {
      if (isLiked) {
        await deleteDoc(ref)
        setLikedComics((prev) => prev.filter((s) => s !== slug))
      } else {
        const comic = comics.find((c) => (c.slug || c.link.split('/').filter(Boolean).pop()) === slug)
        setLikedComics((prev) => [...prev, slug])
        await setDoc(ref, {
          userId: user.uid,
          slug,
          title: comic?.title ?? '',
          poster: comic?.image || comic?.thumb || comic?.thumbnail || '',
          type: 'comic',
          createdAt: new Date().toISOString(),
        })
      }
    } catch {
      if (!isLiked) setLikedComics((prev) => prev.filter((s) => s !== slug))
    }
  }

  const handleRandomComic = async () => {
    setRandomLoading(true)
    try {
      const res = await fetch(API.komiku.random)
      const j = await res.json()
      const slug = j.result?.slug || (j.result?.url ? j.result.url.split('/').filter(Boolean).pop() : '')
      if (j.success && slug) {
        router.push(`/comic/${slug}`)
      } else {
        Swal.fire({ icon: 'info', title: 'Coba Lagi', text: 'Gagal mengambil komik acak' })
      }
    } catch {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Koneksi gagal' })
    } finally {
      setRandomLoading(false)
    }
  }

  const currentLabel = selectedGenre
    ? selectedGenre.replace(/-/g, ' ')
    : TYPE_OPTIONS.find((t) => t.id === selectedType)?.label ?? 'Komik'

  const rowComics = !selectedGenre ? comics.slice(0, 12) : []

  if (initialLoad) return <ComicPageSkeleton />

  return (
    <div>
      {!selectedGenre && sliderItems.length > 0 && <HeroSlider items={sliderItems} />}

      {rowComics.length > 0 && (
        <MediaRow
          title="Komik Pilihan"
          subtitle="Koleksi populer & rilisan terbaru dari Komiku"
        >
          <ComicContentGrid
            comics={rowComics}
            onLike={handleLike}
            likedComics={effectiveLikedComics}
            layout="row"
          />
        </MediaRow>
      )}

      {/* Header + Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-300 dark:border-zinc-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 block mb-1">
            Komiku Index · {currentLabel}
          </span>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white leading-none">
            Koleksi Komik
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
            Manga, Manhwa, dan Manhua bahasa Indonesia terlengkap dari Komiku
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
            <div className="inline-flex flex-nowrap border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 bg-white dark:bg-[#141414]">
              {TYPE_OPTIONS.map((t) => {
                const active = !selectedGenre && selectedType === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedType(t.id)
                      setSelectedGenre(null)
                    }}
                    className={`px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            onClick={handleRandomComic}
            disabled={randomLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-red-600 hover:text-red-600 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            title="Buka komik secara acak"
          >
            {randomLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Dices className="w-3.5 h-3.5" />}
            <span>Acak</span>
          </button>

          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setFilterDropdownOpen((v) => !v)}
              className="flex items-center justify-between gap-2 px-3.5 py-2 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-800 dark:text-white hover:border-red-600 transition-colors cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span>{selectedGenre ? currentLabel : 'Genre'}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform ${filterDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {filterDropdownOpen && (
              <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-1 w-64 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 z-50 overflow-hidden p-2 max-h-80 overflow-y-auto custom-scroll">
                <p className="px-2 py-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-[0.18em] border-b border-zinc-200 dark:border-zinc-800 mb-1.5">
                  Pilih Genre
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {genresList.map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        setSelectedGenre(g)
                        setFilterDropdownOpen(false)
                      }}
                      className={`text-left px-2.5 py-1.5 text-xs transition-colors truncate cursor-pointer capitalize ${
                        selectedGenre === g
                          ? 'bg-red-600 text-white font-bold'
                          : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {g.replace(/-/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ComicContentGrid
        comics={comics}
        onLike={handleLike}
        likedComics={effectiveLikedComics}
        loading={loading && comics.length === 0}
        hasMore={false}
      />

      <div ref={observerRef} className="flex justify-center py-10">
        {loading && comics.length > 0 && (
          <Loader2 className="w-5 h-5 text-red-600 animate-spin" />
        )}
      </div>

      {!loading && comics.length === 0 && (
        <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] text-center py-20 text-zinc-500 text-xs uppercase tracking-[0.14em]">
          Tidak ada komik ditemukan untuk filter ini.
        </div>
      )}
    </div>
  )
}
