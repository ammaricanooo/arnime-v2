'use client'

import { useParams, notFound, useRouter } from 'next/navigation'
import { useEffect, useState, useMemo } from 'react'
import { BookOpen, Calendar, User, Layers, Heart, Share2, Loader2, ArrowUpDown, Search, Play } from 'lucide-react'
import useAuth from '@/lib/useAuth'
import { useBookmarkToggle, saveHistory } from '@/lib/useBookmark'
import BackButton from '@/components/ui/BackButton'
import { API } from '@/lib/constants'
import type { ComicDetail } from '@/lib/types'
import Swal from 'sweetalert2'

const Skeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="h-8 w-28 bg-zinc-200 dark:bg-zinc-800" />
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-3">
        <div className="aspect-3/4 bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="md:col-span-9 space-y-4">
        <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-10 w-3/4 bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-24 bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </div>
  </div>
)

export default function ComicDetailClientPage() {
  const params = useParams<{ slug: string }>()
  const slug = params?.slug
  const router = useRouter()
  const { user } = useAuth()
  const [comic, setComic] = useState<ComicDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchChapter, setSearchChapter] = useState('')
  const [sortAsc, setSortAsc] = useState(false)

  const { isLiked, loading: likeLoading, toggle } = useBookmarkToggle(user, slug ?? '')

  useEffect(() => {
    if (!slug) return

    async function loadData() {
      setLoading(true)
      try {
        let res = await fetch(API.komiku.detail(slug!))
        let j = await res.json()
        if (!j.success && !j.result) {
          res = await fetch(API.komiku.detail(API.komiku.comicUrl(slug!)))
          j = await res.json()
        }

        if (j.success && j.result) {
          setComic(j.result)
        } else {
          setError('Komik tidak ditemukan atau gagal dimuat')
        }
      } catch {
        setError('Gagal memuat data komik')
      } finally {
        setLoading(false)
      }
    }

    void loadData()
  }, [slug])

  const chaptersList = useMemo(() => {
    if (!comic?.chapters) return []
    const list = [...comic.chapters]
    if (sortAsc) list.reverse()
    if (searchChapter.trim()) {
      const q = searchChapter.toLowerCase()
      return list.filter((ch) => ch.title.toLowerCase().includes(q))
    }
    return list
  }, [comic?.chapters, sortAsc, searchChapter])

  if (!slug) return notFound()
  if (loading) return <Skeleton />
  if (error || !comic) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-4">
        <p className="text-zinc-600 dark:text-zinc-400">{error ?? 'Comic not found'}</p>
        <BackButton href="/comic" label="Kembali ke Komik" />
      </div>
    )
  }

  const handleToggleLike = () =>
    toggle({ slug: slug!, title: comic.title, poster: comic.thumbnail, type: 'comic' })

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: comic.title, url })
      else {
        await navigator.clipboard.writeText(url)
        Swal.fire({ icon: 'success', title: 'Link copied!', timer: 1000, showConfirmButton: false })
      }
    } catch {
      // cancelled
    }
  }

  const handleReadChapter = async (chapterSlug: string, chapterTitle: string) => {
    if (user) {
      await saveHistory(user.uid, {
        slug: slug!,
        title: comic.title,
        poster: comic.thumbnail,
        lastEpisodeName: chapterTitle,
        lastEpisodeSlug: chapterSlug,
        type: 'comic',
      }).catch(() => {})
    }
    router.push(`/comic/${slug}/chapter/${chapterSlug}`)
  }

  const rawChapters = comic.chapters || []
  const latestCh = rawChapters[0]
  const firstCh = rawChapters[rawChapters.length - 1]

  const firstChSlug = firstCh ? (firstCh.slug || (firstCh.url.split('/').filter(Boolean).pop() ?? '')) : ''
  const latestChSlug = latestCh ? (latestCh.slug || (latestCh.url.split('/').filter(Boolean).pop() ?? '')) : ''

  const chapterButtonClass =
    'min-w-0 flex items-center gap-3 p-3 bg-white/95 dark:bg-[#141414]/95 border border-zinc-300 dark:border-zinc-800 hover:border-red-600 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors group text-left cursor-pointer'

  return (
    <div className="pb-10">
      {/* Preserved blurred poster gradient backdrop */}
      <div className="absolute -inset-x-4 md:-inset-x-10 -top-5 md:-top-6 h-[420px] z-0 overflow-hidden pointer-events-none mask-[linear-gradient(to_bottom,black_0%,transparent_85%)]">
        <img
          src={comic.thumbnail || '/placeholder.svg'}
          alt=""
          className="w-full h-full object-cover blur-3xl scale-110 opacity-40 saturate-150"
        />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between pb-6">
        <BackButton href="/comic" label="Kembali ke Komik" />
        <div className="flex border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md">
          <button
            onClick={handleToggleLike}
            disabled={likeLoading}
            className={`p-2.5 transition-colors cursor-pointer ${
              isLiked
                ? 'bg-red-600 text-white'
                : 'text-zinc-600 dark:text-zinc-200 hover:text-red-600'
            }`}
            title="Simpan Favorit"
          >
            {likeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />}
          </button>
          <button
            onClick={handleShare}
            className="p-2.5 text-zinc-600 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            title="Bagikan"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10">
        {/* Poster & Quick Actions (compact on mobile, sticky column on desktop) */}
        <div className="md:col-span-4 lg:col-span-3 min-w-0">
          <div className="md:sticky md:top-24 grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr] md:grid-cols-1 gap-4 items-end md:items-stretch">
            <div className="border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-900">
              <img
                src={comic.thumbnail || '/placeholder.svg'}
                alt={comic.title}
                onError={(e) => { e.currentTarget.src = '/placeholder.svg' }}
                className="w-full object-cover aspect-3/4 block"
              />
            </div>

            <div className="min-w-0 space-y-2">
              <div className="md:hidden space-y-1 pb-1">
                {(comic.type || comic.status) && (
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-red-600 truncate">
                    {[comic.type, comic.status].filter(Boolean).join(' · ')}
                  </p>
                )}
                <p className="text-sm font-black text-zinc-950 dark:text-white line-clamp-2 leading-snug">
                  {comic.title}
                </p>
              </div>
              {firstCh && firstChSlug && (
                <button
                  onClick={() => handleReadChapter(firstChSlug, firstCh.title)}
                  className="w-full flex items-center justify-center gap-2 py-3 px-3 sm:px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>Mulai Baca (Ch. 1)</span>
                </button>
              )}
              {latestCh && latestChSlug && latestChSlug !== firstChSlug && (
                <button
                  onClick={() => handleReadChapter(latestChSlug, latestCh.title)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 sm:px-4 bg-white dark:bg-[#141414] hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white font-bold text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Chapter Terbaru</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Info & Chapters */}
        <div className="md:col-span-8 lg:col-span-9 min-w-0 space-y-6">
          <div className="hidden md:block">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {comic.type && (
                <span className="px-2.5 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-[0.16em]">
                  {comic.type}
                </span>
              )}
              {comic.status && (
                <span className="px-2.5 py-1 border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-[0.16em]">
                  {comic.status}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-zinc-950 dark:text-white leading-none tracking-tight mb-2">
              {comic.title}
            </h1>
            {comic.alt_title && <p className="text-sm text-zinc-600 dark:text-zinc-300 italic">{comic.alt_title}</p>}
          </div>
          {comic.alt_title && (
            <p className="md:hidden text-xs text-zinc-600 dark:text-zinc-300 italic -mt-2">{comic.alt_title}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 border border-zinc-300 dark:border-zinc-800 divide-y sm:divide-y-0 sm:divide-x divide-zinc-300 dark:divide-zinc-800 bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md text-xs">
            <div className="flex items-center gap-2 p-3.5 text-zinc-600 dark:text-zinc-300">
              <User className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>Author: <strong className="font-bold text-zinc-900 dark:text-white">{comic.author || '—'}</strong></span>
            </div>
            <div className="flex items-center gap-2 p-3.5 text-zinc-600 dark:text-zinc-300">
              <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>Status: <strong className="font-bold text-zinc-900 dark:text-white">{comic.status || '—'}</strong></span>
            </div>
            <div className="flex items-center gap-2 p-3.5 text-zinc-600 dark:text-zinc-300 tabular-nums">
              <Layers className="w-4 h-4 text-zinc-400 shrink-0" />
              <span>Total Chapter: <strong className="font-bold text-zinc-900 dark:text-white">{comic.chapters?.length ?? 0}</strong></span>
            </div>
          </div>

          {comic.genres && comic.genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {comic.genres.map((g) => (
                <span key={g} className="text-[10px] px-2.5 py-1 bg-white/90 dark:bg-[#141414]/90 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-800 font-bold uppercase tracking-[0.1em]">
                  {g.trim()}
                </span>
              ))}
            </div>
          )}

          {comic.description && (
            <div className="bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md p-5 border border-zinc-300 dark:border-zinc-800">
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-1.5 h-3.5 bg-red-600 inline-block" />
                Sinopsis
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">{comic.description}</p>
            </div>
          )}

          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-300 dark:border-zinc-800">
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-red-600" />
                <span>Daftar Chapter ({comic.chapters?.length ?? 0})</span>
              </h2>

              <div className="flex items-center gap-2">
                <div className="relative w-44 sm:w-56">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Cari chapter..."
                    value={searchChapter}
                    onChange={(e) => setSearchChapter(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-600"
                  />
                </div>

                <button
                  onClick={() => setSortAsc((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-red-600 transition-colors cursor-pointer"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>{sortAsc ? 'Terlama' : 'Terbaru'}</span>
                </button>
              </div>
            </div>

            {chaptersList.length === 0 ? (
              <p className="text-xs uppercase tracking-[0.14em] text-zinc-500 text-center py-8 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414]">
                Chapter tidak ditemukan.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[600px] overflow-y-auto custom-scroll pr-1">
                {chaptersList.map((ch) => {
                  const chSlug = ch.slug || (ch.url.split('/').filter(Boolean).pop() ?? '')
                  return (
                    <button key={ch.url} onClick={() => handleReadChapter(chSlug, ch.title)} className={chapterButtonClass}>
                      <BookOpen className="w-4 h-4 text-zinc-400 group-hover:text-red-600 transition-colors shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate text-zinc-900 dark:text-zinc-100 group-hover:text-red-600">{ch.title}</p>
                        <p className="text-[10px] text-zinc-400 uppercase tracking-[0.1em] mt-0.5">{ch.date || 'Rilis'}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
