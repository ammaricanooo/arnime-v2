'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ContentGrid from '@/components/ContentGrid'
import ComicContentGrid from '@/components/ComicContentGrid'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import { db } from '@/lib/firebase'
import { collection, query, where, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore'
import useAuth from '@/lib/useAuth'
import type { AnimeItem, Comic } from '@/lib/types'
import { Tv, BookOpen, Layers, Search, X, Loader2 } from 'lucide-react'
import Swal from 'sweetalert2'

export default function SearchClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const q = searchParams?.get('q') ?? ''
  const { user } = useAuth()

  const [draftQuery, setDraftQuery] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<'all' | 'anime' | 'comic'>('all')
  const [animes, setAnimes] = useState<AnimeItem[]>([])
  const [comics, setComics] = useState<Comic[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [likedSlugs, setLikedSlugs] = useState<string[]>([])
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const inputValue = draftQuery !== null ? draftQuery : q

  const handleInputChange = (val: string) => {
    setDraftQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const trimmed = val.trim()
      router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search', {
        scroll: false,
      })
      setDraftQuery(null)
    }, 350)
  }

  const handleClear = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setDraftQuery(null)
    router.replace('/search', { scroll: false })
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  useEffect(() => {
    if (!user) return
    let cancelled = false
    getDocs(query(collection(db, 'bookmarks'), where('userId', '==', user.uid)))
      .then((snap) => {
        if (!cancelled) setLikedSlugs(snap.docs.map((d) => String(d.data().slug ?? '')))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [user])

  const effectiveLikedSlugs = user ? likedSlugs : []

  useEffect(() => {
    let cancelled = false

    async function runSearch() {
      const trimmed = q.trim()
      if (!trimmed) {
        setAnimes([])
        setComics([])
        setSearched(false)
        setLoading(false)
        return
      }

      setLoading(true)
      setSearched(true)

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
            description?: string
            slug?: string
          }>
        }>(API.komiku.search(trimmed)),
      ])

      if (cancelled) return

      const otakuResults: AnimeItem[] =
        otaku.status === 'fulfilled' ? otaku.value?.result ?? [] : []

      const comicResults: Comic[] =
        komiku.status === 'fulfilled'
          ? (komiku.value?.result ?? []).map((item) => {
              const rawSlug = item.slug || (item.link ? item.link.split('/').filter(Boolean).pop() : '') || ''
              const img = item.thumbnail || item.thumb || ''
              return {
                title: item.title,
                link: item.link,
                slug: rawSlug,
                thumb: img,
                image: img,
                genre: item.type,
                latest_chapter: item.latest_chapter,
                description: item.description,
              }
            })
          : []

      setAnimes(otakuResults)
      setComics(comicResults)
      setLoading(false)
    }

    void runSearch()
    return () => { cancelled = true }
  }, [q])

  const handleToggleLike = async (slug: string, mediaType: 'anime' | 'comic') => {
    if (!user) {
      Swal.fire({ icon: 'error', title: 'Login required', text: 'Masuk akun untuk menyimpan favorit.' })
      return
    }
    const isLiked = effectiveLikedSlugs.includes(slug)
    const ref = doc(db, 'bookmarks', `${user.uid}_${slug}`)
    try {
      if (isLiked) {
        await deleteDoc(ref)
        setLikedSlugs((prev) => prev.filter((s) => s !== slug))
      } else {
        setLikedSlugs((prev) => [...prev, slug])
        if (mediaType === 'anime') {
          const item = animes.find((a) => a.slug === slug)
          await setDoc(ref, {
            userId: user.uid,
            slug,
            title: item?.title ?? '',
            poster: item?.poster ?? '',
            type: 'complete',
            createdAt: new Date().toISOString(),
          })
        } else {
          const item = comics.find((c) => (c.slug || c.link.split('/').filter(Boolean).pop()) === slug)
          await setDoc(ref, {
            userId: user.uid,
            slug,
            title: item?.title ?? '',
            poster: item?.image || item?.thumb || '',
            type: 'comic',
            createdAt: new Date().toISOString(),
          })
        }
      }
    } catch {
      if (!isLiked) setLikedSlugs((prev) => prev.filter((s) => s !== slug))
    }
  }

  const total = animes.length + comics.length

  return (
    <>
      <PageHeader
        title={q ? `Hasil Pencarian: "${q}"` : 'Indeks Pencarian'}
        description={
          loading
            ? 'Mencari di katalog Otakudesu & Komiku...'
            : searched
              ? total > 0
                ? `${animes.length} anime dan ${comics.length} komik ditemukan`
                : 'Tidak ada hasil yang cocok'
              : 'Ketik judul anime atau komik untuk mulai mencari'
        }
      />

      {/* Inline Debounced Search Input */}
      <div className="mb-6">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="search"
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Ketik judul anime atau komik..."
            className="w-full pl-10 pr-10 py-3 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-sm text-zinc-950 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-red-600 transition-colors"
          />
          {loading ? (
            <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-red-600" />
          ) : inputValue ? (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>

      {searched && total > 0 && (
        <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 bg-white dark:bg-[#141414] mb-8">
          <button
            onClick={() => setActiveFilter('all')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-red-600 text-white'
                : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Semua ({total})</span>
          </button>
          <button
            onClick={() => setActiveFilter('anime')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'anime'
                ? 'bg-red-600 text-white'
                : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <Tv className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Anime ({animes.length})</span>
          </button>
          <button
            onClick={() => setActiveFilter('comic')}
            className={`flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
              activeFilter === 'comic'
                ? 'bg-red-600 text-white'
                : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Komik ({comics.length})</span>
          </button>
        </div>
      )}

      {(activeFilter === 'all' || activeFilter === 'anime') && animes.length > 0 && (
        <section className="mb-10">
          {activeFilter === 'all' && (
            <div className="flex items-center gap-2 border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-5">
              <Tv className="w-4 h-4 text-red-600" />
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white">
                Anime ({animes.length})
              </h2>
            </div>
          )}
          <ContentGrid
            animes={animes}
            onLike={(slug) => void handleToggleLike(slug, 'anime')}
            likedAnimes={effectiveLikedSlugs}
            type="complete"
            loading={loading}
            hasMore={false}
          />
        </section>
      )}

      {(activeFilter === 'all' || activeFilter === 'comic') && comics.length > 0 && (
        <section className="mt-8">
          {activeFilter === 'all' && (
            <div className="flex items-center gap-2 border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-5">
              <BookOpen className="w-4 h-4 text-red-600" />
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white">
                Komik ({comics.length})
              </h2>
            </div>
          )}
          <ComicContentGrid
            comics={comics}
            onLike={(slug) => void handleToggleLike(slug, 'comic')}
            likedComics={effectiveLikedSlugs}
            hasMore={false}
          />
        </section>
      )}

      {searched && !loading && total === 0 && (
        <EmptyState
          image="/NotFound.png"
          description={`Tidak ada hasil untuk "${q}". Coba gunakan kata kunci lain.`}
        />
      )}

      {!searched && !loading && (
        <div className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] text-center py-20 text-zinc-500 text-xs uppercase tracking-[0.14em] font-semibold">
          Ketik kata kunci di kotak pencarian untuk menampilkan hasil secara langsung
        </div>
      )}
    </>
  )
}
