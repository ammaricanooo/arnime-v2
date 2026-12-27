'use client'

import { useRouter } from 'next/navigation'
import {
  Download, ChevronDown, Share2, Loader2, Info, Check,
  Star, Tv, Clock, PlayCircle, ChevronRight, Home,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import useAuth from '@/lib/useAuth'
import { saveHistory } from '@/lib/useBookmark'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import { type EpisodeDetail, type AnimeDetail, type EpisodeItem, parseAnimeGenres } from '@/lib/types'
import Swal from 'sweetalert2'

const Skeleton = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-4 w-64 bg-zinc-200 dark:bg-zinc-800" />
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="aspect-video bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-800" />
        <div className="bg-zinc-200 dark:bg-zinc-800 h-44 border border-zinc-300 dark:border-zinc-800" />
      </div>
      <div className="space-y-4">
        <div className="bg-zinc-200 dark:bg-zinc-800 h-72 border border-zinc-300 dark:border-zinc-800" />
        <div className="bg-zinc-200 dark:bg-zinc-800 h-40 border border-zinc-300 dark:border-zinc-800" />
      </div>
    </div>
  </div>
)

function Breadcrumb({
  animeTitle,
  animeSlug,
  episodeTitle,
}: {
  animeTitle: string
  animeSlug: string
  episodeTitle: string
}) {
  const router = useRouter()
  return (
    <nav className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400 flex-wrap mb-4" aria-label="Breadcrumb">
      <button onClick={() => router.push('/')} className="flex items-center gap-1 hover:text-red-600 transition-colors cursor-pointer">
        <Home className="w-3 h-3" />
        <span>Home</span>
      </button>
      <ChevronRight className="w-3 h-3 shrink-0" />
      <button
        onClick={() => router.push(`/anime/${animeSlug}`)}
        className="hover:text-red-600 transition-colors max-w-[180px] truncate cursor-pointer"
      >
        {animeTitle}
      </button>
      <ChevronRight className="w-3 h-3 shrink-0" />
      <span className="text-zinc-900 dark:text-zinc-100 max-w-[220px] truncate">
        {episodeTitle}
      </span>
    </nav>
  )
}

interface ServerDropdownProps {
  mirrors: Record<string, Array<{ nama: string; content: string }>>
  streamUrl?: string | null
  selectedQuality: string
  selectedServer: string
  onSelect: (quality: string, serverName: string, content: string) => void
  onSelectStream?: () => void
  loading: boolean
}

function ServerDropdown({
  mirrors,
  streamUrl,
  selectedQuality,
  selectedServer,
  onSelect,
  onSelectStream,
  loading,
}: ServerDropdownProps) {
  const [open, setOpen] = useState(false)
  const [expandedQuality, setExpandedQuality] = useState(selectedQuality)
  const ref = useRef<HTMLDivElement>(null)
  const qualities = Object.keys(mirrors)
  const hasDefault = !!streamUrl
  const hasOptions = hasDefault || qualities.length > 0

  useEffect(() => {
    setExpandedQuality(selectedQuality)
  }, [selectedQuality])

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  if (!hasOptions) return null

  const isDefaultActive = selectedQuality === 'Default'
  const label = isDefaultActive
    ? 'Default Server'
    : selectedQuality && selectedServer
      ? `${selectedQuality} — ${selectedServer.toUpperCase()}`
      : 'Pilih Server'

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between gap-2 px-3.5 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-bold uppercase tracking-[0.12em] text-zinc-900 dark:text-white hover:border-red-600 transition-colors min-w-44 cursor-pointer"
      >
        <span className="truncate">{label}</span>
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-red-600 shrink-0" />
        ) : (
          <ChevronDown className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        )}
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 z-50 overflow-hidden">
          <div className="max-h-72 overflow-y-auto custom-scroll">
            {hasDefault && (
              <button
                onClick={() => { onSelectStream?.(); setOpen(false) }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  isDefaultActive
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                <span>Default Server</span>
                {isDefaultActive && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            )}

            {qualities.map((q) => (
              <div key={q}>
                <button
                  onClick={() => setExpandedQuality((prev) => (prev === q ? '' : q))}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors border-t border-zinc-200 dark:border-zinc-800 cursor-pointer"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">{q}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${expandedQuality === q ? 'rotate-180' : ''}`} />
                </button>

                {expandedQuality === q &&
                  mirrors[q]?.map((m, i) => {
                    const isActive = selectedQuality === q && selectedServer === m.nama
                    return (
                      <button
                        key={i}
                        onClick={() => { onSelect(q, m.nama, m.content); setOpen(false) }}
                        className={`w-full flex items-center justify-between px-5 py-2.5 text-xs transition-colors border-t border-zinc-200/70 dark:border-zinc-800 cursor-pointer ${
                          isActive
                            ? 'bg-red-600 text-white font-bold'
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                        }`}
                      >
                        <span>Server {m.nama.toUpperCase()}</span>
                        {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    )
                  })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function EpisodeList({
  episodes,
  currentSlug,
  animeSlug,
}: {
  episodes: EpisodeItem[]
  currentSlug: string
  animeSlug: string
}) {
  const router = useRouter()
  const activeRef = useRef<HTMLButtonElement>(null)

  if (episodes.length === 0) return null

  return (
    <div className="bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-300 dark:border-zinc-800 flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white">Daftar Episode</h3>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-400 tabular-nums">{episodes.length} eps</span>
      </div>
      <div className="overflow-y-auto custom-scroll" style={{ maxHeight: '380px' }}>
        {episodes.map((ep, idx) => {
          const isActive = ep.slug === currentSlug
          return (
            <button
              key={ep.slug}
              ref={isActive ? activeRef : undefined}
              onClick={() => router.push(`/anime/${animeSlug}/watch/${ep.slug}`)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors border-b border-zinc-200 dark:border-zinc-800 last:border-0 cursor-pointer ${
                isActive
                  ? 'bg-red-600/10 border-l-2 border-l-red-600'
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-900'
              }`}
            >
              <PlayCircle className={`w-4 h-4 shrink-0 ${isActive ? 'text-red-600' : 'text-zinc-400'}`} />
              <div className="min-w-0 flex-1">
                <p className={`text-[10px] font-bold uppercase tracking-[0.14em] tabular-nums ${isActive ? 'text-red-600' : 'text-zinc-400'}`}>
                  Ep {idx + 1}
                </p>
                <p className={`text-xs truncate leading-tight ${isActive ? 'text-zinc-950 dark:text-white font-bold' : 'text-zinc-700 dark:text-zinc-300 font-medium'}`}>
                  {ep.episode}
                </p>
              </div>
              {isActive && <span className="shrink-0 w-1.5 h-1.5 bg-red-600" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function resolvePlayerSrc(url: string): string {
  if (/^https?:\/\/(?:[a-z0-9-]+\.)?desustream\.(net|info|me|com)\//i.test(url)) {
    return `/api/player?url=${encodeURIComponent(url)}`
  }
  return url
}

export default function WatchClientPage({ slug, episode: episodeSlug }: { slug: string; episode: string }) {
  const router = useRouter()
  const { user } = useAuth()

  const [episodeData, setEpisodeData] = useState<EpisodeDetail | null>(null)
  const [animeDetail, setAnimeDetail] = useState<AnimeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedQuality, setSelectedQuality] = useState('')
  const [selectedServer, setSelectedServer] = useState('')
  const [iframeSrc, setIframeSrc] = useState<string | null>(null)
  const [directVideoSrc, setDirectVideoSrc] = useState<string | null>(null)
  const [iframeLoading, setIframeLoading] = useState(false)
  const [iframeError, setIframeError] = useState<string | null>(null)

  const loadMirror = async (content: string) => {
    setDirectVideoSrc(null)
    setIframeSrc(null)
    setIframeLoading(true)
    setIframeError(null)
    try {
      // Coba endpoint cepat 1-request (/api/otakudesu/iframe)
      try {
        const fastData = await fetchJson<{ result: { iframe?: string | null } | string }>(
          API.otakudesu.iframeFast(content)
        )
        const fastResult = fastData?.result
        const fastUrl =
          typeof fastResult === 'object' && fastResult !== null
            ? fastResult.iframe?.trim()
            : typeof fastResult === 'string'
              ? fastResult.trim()
              : ''

        if (fastUrl && (fastUrl.startsWith('http://') || fastUrl.startsWith('https://'))) {
          setIframeSrc(resolvePlayerSrc(fastUrl))
          return
        }
      } catch {
        // Lanjut ke fallback /nonce + /getiframe jika endpoint baru belum tersedia / error
      }

      // Fallback ke endpoint lama (/nonce + /getiframe)
      const nonceData = await fetchJson<{ result: string }>(API.otakudesu.nonce)
      const nonce = nonceData?.result
      if (!nonce) throw new Error('Failed to get security token')
      const iframeData = await fetchJson<{ result: string }>(API.otakudesu.iframe(content, nonce))
      const raw = iframeData?.result?.trim() ?? ''
      if (raw.startsWith('http://') || raw.startsWith('https://')) {
        setIframeSrc(resolvePlayerSrc(raw))
      } else {
        const parsed = new DOMParser().parseFromString(raw, 'text/html')
        const iframe = parsed.querySelector('iframe')
        if (iframe?.src) setIframeSrc(resolvePlayerSrc(iframe.src))
        else throw new Error('Player could not be loaded')
      }
    } catch (err: unknown) {
      setIframeError(err instanceof Error ? err.message : 'Failed to load player')
    } finally {
      setIframeLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function loadEpisode() {
      setLoading(true)
      setError(null)
      setIframeSrc(null)
      setIframeError(null)

      try {
        const [epData, animeData] = await Promise.all([
          fetchJson<{ result: EpisodeDetail }>(API.otakudesu.episode(episodeSlug)),
          fetchJson<{ result: AnimeDetail }>(API.otakudesu.detail(slug)).catch(() => ({ result: null })),
        ])

        if (cancelled) return
        if (!epData?.result) {
          setError('Episode not found')
          return
        }

        setEpisodeData(epData.result)
        if (animeData?.result) setAnimeDetail(animeData.result as AnimeDetail)

        if (epData.result.direct_url) {
          setDirectVideoSrc(epData.result.direct_url)
          setIframeSrc(null)
          setSelectedQuality('Default')
          setSelectedServer('Default')
        } else if (epData.result.stream_url) {
          setDirectVideoSrc(null)
          setIframeSrc(resolvePlayerSrc(epData.result.stream_url))
          setSelectedQuality('Default')
          setSelectedServer('Default')
        } else {
          const mirror = epData.result.mirror ?? {}
          const firstQuality = Object.keys(mirror).find((q) => mirror[q]?.length > 0)
          if (firstQuality && mirror[firstQuality]?.[0]) {
            const firstServer = mirror[firstQuality][0]
            setSelectedQuality(firstQuality)
            setSelectedServer(firstServer.nama)
            void loadMirror(firstServer.content)
          }
        }
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadEpisode()
    return () => { cancelled = true }
  }, [episodeSlug, slug])

  useEffect(() => {
    if (!episodeData || !user) return
    saveHistory(user.uid, {
      slug,
      title: episodeData.title,
      poster: animeDetail?.poster,
      lastEpisodeName: episodeData.title,
      lastEpisodeSlug: episodeSlug,
    }).catch(() => {})
  }, [episodeData, user, slug, episodeSlug, animeDetail])

  const handleServerSelect = (quality: string, serverName: string, content: string) => {
    setSelectedQuality(quality)
    setSelectedServer(serverName)
    void loadMirror(content)
  }

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: episodeData?.title, url })
      else {
        await navigator.clipboard.writeText(url)
        Swal.fire({ icon: 'success', title: 'Link copied', timer: 1000, showConfirmButton: false })
      }
    } catch {
      // cancelled
    }
  }

  if (loading) return <Skeleton />

  if (error || !episodeData) {
    return (
      <div className="text-center py-20">
        <Info className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <p className="text-zinc-600 dark:text-zinc-400 mb-4">{error ?? 'Episode not found'}</p>
        <button onClick={() => router.push(`/anime/${slug}`)} className="text-red-600 text-xs font-bold uppercase tracking-[0.14em] hover:underline cursor-pointer">
          Kembali ke Detail Anime
        </button>
      </div>
    )
  }

  const mirrors = episodeData.mirror ?? {}
  const downloads = episodeData.download ?? {}
  const hasDownloads = Object.keys(downloads).length > 0
  const episodes = animeDetail?.episodes ?? []

  return (
    <>
      <div className="pb-10">
        <Breadcrumb
          animeTitle={animeDetail?.title ?? slug}
          animeSlug={slug}
          episodeTitle={episodeData.title ?? episodeSlug}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left col: player + info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative bg-black overflow-hidden aspect-video border border-zinc-300 dark:border-zinc-800">
              {iframeLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-10 gap-2">
                  <Loader2 className="w-8 h-8 animate-spin text-red-600" />
                  <p className="text-white text-[10px] font-bold tracking-[0.2em] animate-pulse">LOADING...</p>
                </div>
              )}
              {iframeError ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center bg-[#0c0c0c]">
                  <p className="text-red-400 mb-4 text-sm">{iframeError}</p>
                  <button onClick={() => window.location.reload()} className="bg-red-600 hover:bg-red-700 px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] cursor-pointer">
                    Refresh
                  </button>
                </div>
              ) : directVideoSrc ? (
                <video
                  src={directVideoSrc}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <iframe
                  tabIndex={-1}
                  src={iframeSrc ?? 'about:blank'}
                  allowFullScreen
                  className="w-full h-full border-none"
                  title="Anime Player"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>

            {/* Info Card */}
            <div className="bg-white dark:bg-[#141414] p-5 border border-zinc-300 dark:border-zinc-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="flex-1 min-w-0">
                  {animeDetail?.title && (
                    <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-400 font-bold mb-1 truncate">{animeDetail.title}</p>
                  )}
                  <h1 className="text-base md:text-xl font-black text-zinc-950 dark:text-white leading-tight">
                    {episodeData.title}
                  </h1>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    onClick={handleShare}
                    className="flex items-center gap-1.5 px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-bold uppercase tracking-[0.12em] hover:border-red-600 text-zinc-700 dark:text-white transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>

              {(Object.keys(mirrors).length > 0 || episodeData.stream_url) && (
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.16em] shrink-0">Server</span>
                  <ServerDropdown
                    mirrors={mirrors}
                    streamUrl={episodeData.stream_url}
                    selectedQuality={selectedQuality}
                    selectedServer={selectedServer}
                    onSelect={handleServerSelect}
                    onSelectStream={() => {
                      setSelectedQuality('Default')
                      setSelectedServer('Default')
                      if (episodeData.direct_url) {
                        setDirectVideoSrc(episodeData.direct_url)
                        setIframeSrc(null)
                      } else {
                        setDirectVideoSrc(null)
                        setIframeSrc(episodeData.stream_url ? resolvePlayerSrc(episodeData.stream_url) : null)
                      }
                    }}
                    loading={iframeLoading}
                  />
                </div>
              )}

              {animeDetail && (
                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                  {animeDetail.score && (
                    <div className="flex items-center gap-1 text-amber-500 font-bold tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {animeDetail.score}
                    </div>
                  )}
                  {animeDetail.total_episode && (
                    <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400 tabular-nums">
                      <Tv className="w-3.5 h-3.5" />
                      {animeDetail.total_episode} Eps
                    </div>
                  )}
                  {animeDetail.duration && (
                    <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                      <Clock className="w-3.5 h-3.5" />
                      {animeDetail.duration}
                    </div>
                  )}
                  {animeDetail.status && (
                    <span className="px-2 py-0.5 bg-red-600/15 text-red-600 text-[10px] font-bold uppercase tracking-[0.12em]">
                      {animeDetail.status}
                    </span>
                  )}
                  {animeDetail.genre && (
                    <div className="flex flex-wrap gap-1">
                      {parseAnimeGenres(animeDetail.genre)
                        .slice(0, 4)
                        .map((g) => (
                          <span key={g.name} className="px-2 py-0.5 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 text-[10px] font-semibold uppercase tracking-[0.08em]">
                            {g.name}
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* Prev / Next */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  disabled={!episodeData.has_previous_episode}
                  onClick={() => router.push(`/anime/${slug}/watch/${episodeData.previous_episode?.slug}`)}
                  className="py-2.5 border border-zinc-300 dark:border-zinc-700 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-30 hover:border-red-600 text-zinc-900 dark:text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  ← Episode Sebelumnya
                </button>
                <button
                  disabled={!episodeData.has_next_episode}
                  onClick={() => router.push(`/anime/${slug}/watch/${episodeData.next_episode?.slug}`)}
                  className="py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Episode Selanjutnya →
                </button>
              </div>
            </div>

            {hasDownloads && (
              <div className="bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 overflow-hidden">
                <details className="group">
                  <summary className="flex justify-between items-center px-5 py-3.5 cursor-pointer text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white list-none">
                    <span className="flex items-center gap-2">
                      <Download className="w-4 h-4 text-red-600" />
                      Download Links
                    </span>
                    <ChevronDown className="w-4 h-4 text-zinc-400 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="px-5 pb-4 space-y-4 border-t border-zinc-200 dark:border-zinc-800 pt-3">
                    {Object.entries(downloads).map(([format, links]) => (
                      <div key={format}>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-red-600 mb-2">
                          {format.replace(/^dmp4/i, 'MP4 ').replace(/^dmkv/i, 'MKV ').trim()}
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
                          {(links as Array<{ provider: string; link: string }>).map((link, i) => (
                            <a
                              key={i}
                              href={link.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-1.5 p-2 text-xs bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-800 hover:text-red-600 hover:border-red-600 transition-colors font-semibold text-center"
                            >
                              <Download className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span className="truncate">{link.provider}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            )}
          </div>

          {/* Right col */}
          <div className="space-y-4">
            {animeDetail && (
              <div className="bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 overflow-hidden">
                {animeDetail.poster && (
                  <div className="relative h-28 overflow-hidden">
                    <img src={animeDetail.poster} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 blur-sm opacity-50" />
                    <div className="absolute inset-0 bg-linear-to-t from-black/85 to-transparent" />
                    <img
                      src={animeDetail.poster}
                      alt={animeDetail.title}
                      className="absolute bottom-2.5 left-3 w-11 h-16 object-cover border border-white/30"
                    />
                    <div className="absolute bottom-2.5 left-3 right-3 pl-14">
                      <p className="text-white font-bold text-sm line-clamp-2 leading-tight">{animeDetail.title}</p>
                      {animeDetail.japanese && (
                        <p className="text-white/60 text-[10px] mt-0.5 line-clamp-1">{animeDetail.japanese}</p>
                      )}
                    </div>
                  </div>
                )}
                <div className="px-4 py-3 space-y-2">
                  {animeDetail.synopsis && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-3">
                      {animeDetail.synopsis}
                    </p>
                  )}
                  <button
                    onClick={() => router.push(`/anime/${slug}`)}
                    className="text-[11px] font-bold uppercase tracking-[0.12em] text-red-600 hover:underline cursor-pointer"
                  >
                    Lihat detail lengkap →
                  </button>
                </div>
              </div>
            )}

            {episodes.length > 0 && (
              <EpisodeList episodes={episodes} currentSlug={episodeSlug} animeSlug={slug} />
            )}
          </div>
        </div>
      </div>
    </>
  )
}
