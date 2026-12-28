'use client'

import { useRouter } from 'next/navigation'
import { Heart, Share2, Loader2, Star, Play, Clock, Tv, PlayCircle, Package, Layers } from 'lucide-react'
import { useState, useEffect } from 'react'
import useAuth from '@/lib/useAuth'
import { useBookmarkToggle, saveHistory } from '@/lib/useBookmark'
import BackButton from '@/components/ui/BackButton'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import { type AnimeDetail, parseAnimeGenres, formatAnimeStudio } from '@/lib/types'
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

export default function AnimeClientPage({ slug }: { slug: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const [detail, setDetail] = useState<AnimeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { isLiked, loading: likeLoading, toggle } = useBookmarkToggle(user, slug)

  useEffect(() => {
    fetchJson<{ result: AnimeDetail }>(API.otakudesu.detail(slug))
      .then(({ result }) => setDetail(result ?? null))
      .catch((err) => setError(err?.message ?? 'Failed to load'))
      .finally(() => setLoading(false))
  }, [slug])

  const handleToggleLike = () =>
    toggle({
      slug,
      title: detail?.title,
      poster: detail?.poster,
      type: detail?.status === 'Completed' ? 'complete' : 'ongoing',
    })

  const handleWatch = async (epSlug: string, epTitle: string) => {
    if (user && detail) {
      await saveHistory(user.uid, {
        slug,
        title: detail.title,
        poster: detail.poster,
        lastEpisodeName: epTitle,
        lastEpisodeSlug: epSlug,
      }).catch(() => {})
    }
    router.push(`/anime/${slug}/watch/${epSlug}`)
  }

  const handleBatch = async (batchSlug: string, batchTitle: string) => {
    if (user && detail) {
      await saveHistory(user.uid, {
        slug,
        title: detail.title,
        poster: detail.poster,
        lastEpisodeName: batchTitle,
        lastEpisodeSlug: batchSlug,
      }).catch(() => {})
    }
    router.push(`/anime/${slug}/batch/${batchSlug}`)
  }

  const handleFull = async (fullSlug: string, fullTitle: string) => {
    if (user && detail) {
      await saveHistory(user.uid, {
        slug,
        title: detail.title,
        poster: detail.poster,
        lastEpisodeName: fullTitle,
        lastEpisodeSlug: fullSlug,
      }).catch(() => {})
    }
    router.push(`/anime/${slug}/full/${fullSlug}`)
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: detail?.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        Swal.fire({ icon: 'success', title: 'Link copied!', timer: 1000, showConfirmButton: false })
      }
    } catch {
      // share cancelled
    }
  }

  if (loading) return <Skeleton />

  if (error || !detail) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-4">
        <p className="text-zinc-600 dark:text-zinc-400">{error ?? 'Anime not found'}</p>
        <BackButton />
      </div>
    )
  }

  const firstEpisode = detail.episodes?.[0]
  const episodeButtonClass =
    'min-w-0 flex items-center gap-3 p-3.5 bg-white/95 dark:bg-[#141414]/95 border border-zinc-300 dark:border-zinc-800 hover:border-red-600 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors group text-left cursor-pointer'

  return (
    <div className="pb-10">
      {/* Preserved blurred poster gradient backdrop */}
      <div className="absolute -inset-x-4 md:-inset-x-10 -top-5 md:-top-6 h-[420px] z-0 overflow-hidden pointer-events-none mask-[linear-gradient(to_bottom,black_0%,transparent_85%)]">
        <img
          src={detail.poster || '/placeholder.svg'}
          alt=""
          className="w-full h-full object-cover blur-3xl scale-110 opacity-45 saturate-150"
        />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between pb-6">
        <BackButton href="/" label="Kembali ke Home" />
        <div className="flex border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md">
          <button
            onClick={handleToggleLike}
            disabled={likeLoading}
            className={`p-2.5 transition-colors cursor-pointer ${
              isLiked
                ? 'bg-red-600 text-white'
                : 'text-zinc-600 dark:text-zinc-200 hover:text-red-600'
            }`}
            aria-label="Toggle favorite"
          >
            {likeLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            )}
          </button>
          <button
            onClick={handleShare}
            className="p-2.5 text-zinc-600 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Share"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10">
        {/* Poster (compact on mobile, sticky column on desktop) */}
        <div className="md:col-span-3 min-w-0">
          <div className="md:sticky md:top-24 grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr] md:grid-cols-1 gap-4 items-end md:items-stretch">
            <div className="border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-900">
              <img
                src={detail.poster || '/placeholder.svg'}
                alt={detail.title || 'Anime Poster'}
                onError={(e) => { e.currentTarget.src = '/placeholder.svg' }}
                className="w-full object-cover aspect-3/4 block"
              />
            </div>
            <div className="min-w-0 space-y-2 md:space-y-3">
              <div className="md:hidden space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-red-600 truncate">
                  {detail.tipe || 'Anime'} · {detail.status || 'Unknown'}
                </p>
                <p className="text-sm font-black text-zinc-950 dark:text-white line-clamp-2 leading-snug">
                  {detail.title}
                </p>
              </div>
              {firstEpisode && (
                <button
                  onClick={() => handleWatch(firstEpisode.slug, firstEpisode.episode)}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>Putar Episode 1</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="md:col-span-9 min-w-0 space-y-6">
          <div className="hidden md:block">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-[0.16em]">
                {detail.tipe || 'Anime'}
              </span>
              <span className="px-2.5 py-1 border border-zinc-400/50 dark:border-white/25 bg-white/75 dark:bg-black/50 backdrop-blur-sm text-zinc-900 dark:text-white text-[10px] font-bold uppercase tracking-[0.16em]">
                {detail.status || 'Unknown'}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-zinc-950 dark:text-white leading-none tracking-tight mb-2">
              {detail.title}
            </h1>
            {detail.japanese && (
              <p className="text-zinc-600 dark:text-zinc-300 text-sm">{detail.japanese}</p>
            )}
          </div>
          {detail.japanese && (
            <p className="md:hidden text-zinc-600 dark:text-zinc-300 text-xs -mt-2">{detail.japanese}</p>
          )}

          {/* Stats */}
          <div className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.14em] font-bold tabular-nums">
            <div className="flex items-center gap-1.5 text-zinc-900 dark:text-white">
              <Star className="w-4 h-4 text-amber-400 fill-current" />
              <span>{detail.score || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
              <Tv className="w-4 h-4 text-red-600" />
              <span>{detail.total_episode || '?'} Episode</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
              <Clock className="w-4 h-4 text-zinc-400" />
              <span>{detail.duration || '—'}</span>
            </div>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-zinc-300 dark:border-zinc-800 divide-y sm:divide-y-0 sm:divide-x divide-zinc-300 dark:divide-zinc-800 bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md">
            <div className="p-4 min-w-0">
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.16em] mb-1">Studio</p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-words">
                {formatAnimeStudio(detail.studio)}
              </p>
            </div>
            <div className="p-4 min-w-0">
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.16em] mb-1">Rilis</p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-words">{detail.release_date || '—'}</p>
            </div>
            <div className="col-span-2 p-4 min-w-0">
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.16em] mb-2">Genre</p>
              <div className="flex flex-wrap gap-1.5">
                {parseAnimeGenres(detail.genre).map((g) => (
                  <span
                    key={g.name}
                    className="text-[10px] px-2 py-0.5 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-semibold uppercase tracking-[0.1em]"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Synopsis */}
          {detail.synopsis && (
            <div className="bg-white/90 dark:bg-[#141414]/90 backdrop-blur-md border border-zinc-300 dark:border-zinc-800 p-5">
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                <span className="w-1.5 h-3.5 bg-red-600 inline-block" />
                Sinopsis
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">{detail.synopsis}</p>
            </div>
          )}

          {/* Episodes */}
          {detail.episodes && detail.episodes.length > 0 && (
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-4">
                Daftar Episode ({detail.episodes.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {detail.episodes.map((ep, idx) => (
                  <button key={ep.slug} onClick={() => handleWatch(ep.slug, ep.episode)} className={episodeButtonClass}>
                    <PlayCircle className="w-6 h-6 text-zinc-400 group-hover:text-red-600 transition-colors shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.14em] tabular-nums">Episode {idx + 1}</p>
                      <p className="text-xs font-bold truncate text-zinc-900 dark:text-zinc-100 mt-0.5">{ep.episode}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Batch */}
          {detail.batch && detail.batch.length > 0 && (
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-4">
                Batch Download
              </h2>
              <div className="space-y-2">
                {detail.batch.map((b) => (
                  <button key={b.slug} onClick={() => handleBatch(b.slug, b.episode)} className={`${episodeButtonClass} w-full`}>
                    <Package className="w-5 h-5 text-zinc-400 group-hover:text-red-600 transition-colors shrink-0" />
                    <p className="min-w-0 flex-1 text-sm font-semibold truncate text-zinc-900 dark:text-zinc-100">{b.episode}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Full/Lengkap */}
          {detail.lengkap && detail.lengkap.length > 0 && (
            <div>
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-4">
                Full Series
              </h2>
              <div className="space-y-2">
                {detail.lengkap.map((f) => (
                  <button key={f.slug} onClick={() => handleFull(f.slug, f.episode)} className={`${episodeButtonClass} w-full`}>
                    <Layers className="w-5 h-5 text-zinc-400 group-hover:text-red-600 transition-colors shrink-0" />
                    <p className="min-w-0 flex-1 text-sm font-semibold truncate text-zinc-900 dark:text-zinc-100">{f.episode}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
