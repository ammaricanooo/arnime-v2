'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Loader2, ChevronDown } from 'lucide-react'
import { db } from '@/lib/firebase'
import { doc, setDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore'
import useAuth from '@/lib/useAuth'
import ContentGrid from '@/components/ContentGrid'
import HeroSlider, { type SliderItem } from '@/components/HeroSlider'
import MediaRow from '@/components/MediaRow'
import { fetchJson } from '@/lib/fetchJson'
import { API, MAX_PAGES } from '@/lib/constants'
import type { AnimeItem } from '@/lib/types'
import Swal from 'sweetalert2'

interface Genre {
  name: string
  slug: string
}

const TYPE_OPTIONS = [
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'complete', label: 'Complete' },
] as const

function GenreDropdown({
  genres,
  selectedGenre,
  onSelectGenre,
}: {
  genres: string[]
  selectedGenre: string
  onSelectGenre: (g: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const label = selectedGenre === 'All' ? 'Genre' : selectedGenre

  return (
    <div ref={ref} className="relative flex-1 min-w-0 sm:flex-none sm:w-44">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 sm:px-3.5 py-2 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white hover:border-red-600 transition-colors text-[11px] cursor-pointer"
      >
        <span className="font-bold uppercase tracking-[0.12em] truncate">{label}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 shrink-0 ml-1.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 w-48 sm:w-56 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 z-50 overflow-hidden">
          <div className="max-h-72 overflow-y-auto custom-scroll divide-y divide-zinc-200 dark:divide-zinc-800/80">
            {['All', ...genres].map((genre) => (
              <button
                key={genre}
                onClick={() => { onSelectGenre(genre); setOpen(false) }}
                className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                  selectedGenre === genre
                    ? 'bg-red-600 text-white font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                {genre === 'All' ? 'Semua Genre' : genre}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PageSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="w-full mb-10 border border-zinc-300 dark:border-zinc-800 bg-zinc-200 dark:bg-[#141414] h-[340px] md:h-[420px]" />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-300 dark:border-zinc-800 pb-4 mb-6">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-7 w-56 bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="h-9 w-48 bg-zinc-200 dark:bg-zinc-800" />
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

export default function HomePage() {
  const { user } = useAuth()

  const [genres, setGenres] = useState<string[]>([])
  const [genreMap, setGenreMap] = useState<Record<string, string>>({})
  const [selectedType, setSelectedType] = useState<'ongoing' | 'complete'>('ongoing')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [animes, setAnimes] = useState<AnimeItem[]>([])
  const [sliderItems, setSliderItems] = useState<SliderItem[]>([])
  const [initialLoad, setInitialLoad] = useState(true)
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [likedAnimes, setLikedAnimes] = useState<string[]>([])
  const observerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    getDocs(query(collection(db, 'bookmarks'), where('userId', '==', user.uid)))
      .then((snap) => {
        if (!cancelled) setLikedAnimes(snap.docs.map((d) => d.data().slug))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user])

  const effectiveLikedAnimes = user ? likedAnimes : []

  useEffect(() => {
    fetchJson<{ result: Genre[] }>(API.otakudesu.genre)
      .then(({ result }) => {
        if (Array.isArray(result)) {
          setGenres(result.map((g) => g.name))
          setGenreMap(Object.fromEntries(result.map((g) => [g.name, g.slug])))
        }
      })
      .catch(() => setGenres(['Action', 'Adventure', 'Comedy', 'Drama']))
  }, [])

  const fetchAnimes = useCallback(
    async (page: number, append = false) => {
      if (page > MAX_PAGES) {
        setHasMore(false)
        return
      }
      setLoading(true)
      try {
        const url =
          selectedGenre !== 'All'
            ? API.otakudesu.byGenre(genreMap[selectedGenre] ?? selectedGenre.toLowerCase(), page)
            : API.otakudesu.list(selectedType, page)

        const data = await fetchJson<{ result: AnimeItem[] }>(url)
        if (data?.result && Array.isArray(data.result)) {
          const results = data.result
          if (!append) {
            const picks = results
              .filter((a) => a.poster)
              .slice(0, 6)
              .map<SliderItem>((a) => {
                const epBadge = a.current_episode
                  ? a.current_episode.toLowerCase().startsWith('ep')
                    ? a.current_episode
                    : `Ep ${a.current_episode}`
                  : a.total_episode
                    ? `${a.total_episode}`
                    : undefined
                return {
                  slug: a.slug,
                  title: a.title,
                  poster: a.poster,
                  badge: epBadge,
                  subtitle: a.studio ?? a.release_day,
                  type: 'anime',
                }
              })
            setSliderItems(picks)
          }
          setAnimes((prev) => (append ? [...prev, ...results] : results))
          setHasMore(page < MAX_PAGES && results.length > 0)
        }
      } catch {
        // keep existing data
      } finally {
        setLoading(false)
        setInitialLoad(false)
      }
    },
    [selectedType, selectedGenre, genreMap]
  )

  useEffect(() => {
    setCurrentPage(1)
    setAnimes([])
    setHasMore(true)
    setInitialLoad(true)
    void fetchAnimes(1, false)
  }, [selectedType, selectedGenre, fetchAnimes])

  useEffect(() => {
    const el = observerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loading && animes.length > 0) {
          const next = currentPage + 1
          setCurrentPage(next)
          void fetchAnimes(next, true)
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loading, currentPage, animes.length, fetchAnimes])

  const handleLike = async (slug: string) => {
    if (!user) {
      Swal.fire({ icon: 'error', title: 'Login required', text: 'Masuk akun untuk menyimpan favorit.' })
      return
    }
    const isLiked = effectiveLikedAnimes.includes(slug)
    const ref = doc(db, 'bookmarks', `${user.uid}_${slug}`)
    try {
      if (isLiked) {
        await deleteDoc(ref)
        setLikedAnimes((prev) => prev.filter((s) => s !== slug))
      } else {
        const anime = animes.find((a) => a.slug === slug)
        setLikedAnimes((prev) => [...prev, slug])
        await setDoc(ref, {
          userId: user.uid,
          slug,
          title: anime?.title ?? '',
          poster: anime?.poster ?? '',
          type: selectedType,
          createdAt: new Date().toISOString(),
        })
      }
    } catch {
      if (!isLiked) setLikedAnimes((prev) => prev.filter((s) => s !== slug))
    }
  }

  const title =
    selectedGenre !== 'All'
      ? `Genre: ${selectedGenre}`
      : selectedType === 'ongoing'
        ? 'Sedang Tayang (Ongoing)'
        : 'Anime Tamat (Complete)'

  const rowAnimes = selectedGenre === 'All' ? animes.slice(0, 12) : []

  if (initialLoad) return <PageSkeleton />

  return (
    <>
      {selectedGenre === 'All' && sliderItems.length > 0 && (
        <HeroSlider items={sliderItems} />
      )}

      {/* Horizontal Netflix Row */}
      {rowAnimes.length > 0 && (
        <MediaRow
          title={selectedType === 'ongoing' ? 'Sorotan Minggu Ini' : 'Rekomendasi Tamat'}
          subtitle="Pilihan terbaik dari Otakudesu"
        >
          <ContentGrid
            animes={rowAnimes}
            onLike={handleLike}
            likedAnimes={effectiveLikedAnimes}
            type={selectedType}
            layout="row"
          />
        </MediaRow>
      )}

      {/* Filter Bar + Catalog Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-300 dark:border-zinc-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 block mb-1">
            Otakudesu Index
          </span>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white leading-none">
            {title}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
            Jelajahi katalog anime subtitle Indonesia dari Otakudesu
          </p>
        </div>

        <div className="flex flex-nowrap items-center gap-2 w-full sm:w-auto">
          <div className="inline-flex shrink-0 border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 bg-white dark:bg-[#141414]">
            {TYPE_OPTIONS.map((t) => {
              const active = selectedGenre === 'All' && selectedType === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedType(t.id)
                    setSelectedGenre('All')
                  }}
                  className={`px-3 sm:px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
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

          <GenreDropdown
            genres={genres}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
          />
        </div>
      </div>

      <ContentGrid
        animes={animes}
        onLike={handleLike}
        likedAnimes={effectiveLikedAnimes}
        type={selectedType}
        loading={loading && animes.length === 0}
        hasMore={false}
      />

      <div ref={observerRef} className="flex justify-center py-10">
        {loading && animes.length > 0 && (
          <Loader2 className="w-5 h-5 text-red-600 animate-spin" />
        )}
      </div>

      {!loading && animes.length === 0 && (
        <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] text-center py-20 text-zinc-500 text-xs uppercase tracking-[0.14em]">
          Anime tidak ditemukan
        </div>
      )}
    </>
  )
}
