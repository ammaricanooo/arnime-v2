'use client'

import { useState } from 'react'
import {
  Download, Zap, ExternalLink, Link as LinkIcon,
  Loader2, Music, Video, AlertCircle, Image as ImageIcon,
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import { API } from '@/lib/constants'

const PLATFORM_MATCHERS: Array<{ hosts: string[]; endpoint: (url: string) => string }> = [
  { hosts: ['tiktok.com'], endpoint: API.download.tiktok },
  { hosts: ['douyin.com'], endpoint: API.download.douyin },
  { hosts: ['youtube.com', 'youtu.be'], endpoint: API.download.youtube },
  { hosts: ['instagram.com'], endpoint: API.download.instagram },
  { hosts: ['twitter.com', 'x.com'], endpoint: API.download.twitter },
  { hosts: ['facebook.com', 'fb.watch'], endpoint: API.download.facebook },
  { hosts: ['spotify.com'], endpoint: API.download.spotify },
  { hosts: ['pinterest.com', 'pin.it'], endpoint: API.download.pinterest },
  { hosts: ['threads.net', 'threads.com'], endpoint: API.download.threads },
  { hosts: ['bilibili.tv', 'bilibili.com', 'bstation'], endpoint: API.download.bstation },
  { hosts: ['soundcloud.com'], endpoint: API.download.soundcloud },
]

function resolveDownloadEndpoint(targetUrl: string): string {
  const lower = targetUrl.toLowerCase()
  const matched = PLATFORM_MATCHERS.find((p) => p.hosts.some((h) => lower.includes(h)))
  return matched ? matched.endpoint(targetUrl) : API.download.aio(targetUrl)
}

interface MediaResult {
  title?: string
  cover?: string
  author?: {
    nickname?: string
    unique_id?: string
    avatar?: string
  }
  duration?: number | string
  videoUrl?: string
  hdVideoUrl?: string
  musicUrl?: string
  images?: string[]
  downloads?: Array<{ label: string; url: string }>
}

export default function DownloadPageClient() {
  const [mediaUrl, setMediaUrl] = useState('')
  const [mediaLoading, setMediaLoading] = useState(false)
  const [mediaResult, setMediaResult] = useState<MediaResult | null>(null)
  const [mediaError, setMediaError] = useState<string | null>(null)

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) setMediaUrl(text.trim())
    } catch {
      // Clipboard denied
    }
  }

  const handleFetchMedia = async (e: React.FormEvent) => {
    e.preventDefault()
    const targetUrl = mediaUrl.trim()
    if (!targetUrl) return

    setMediaLoading(true)
    setMediaError(null)
    setMediaResult(null)

    try {
      const endpoint = resolveDownloadEndpoint(targetUrl)
      let res = await fetch(endpoint)
      let data = await res.json()

      const lower = targetUrl.toLowerCase()
      if ((!data?.success || !data?.result) && (lower.includes('youtube.com') || lower.includes('youtu.be'))) {
        res = await fetch(API.download.ytmp4(targetUrl))
        data = await res.json()
      }

      if (data?.success && data?.result) {
        const r = data.result
        const parsed: MediaResult = {
          title: r.title || r.desc || r.caption || 'Media Download',
          cover: r.cover || r.thumbnail || r.origin_cover || r.image,
          author: typeof r.author === 'object' ? r.author : r.author ? { nickname: String(r.author) } : undefined,
          duration: r.duration,
          videoUrl: r.hdplay || r.play || r.video || r.dlink || r.url,
          hdVideoUrl: r.hdplay || r.play,
          musicUrl: r.music || r.audio,
          images: Array.isArray(r.images) ? r.images : undefined,
        }

        if (Array.isArray(r.medias)) {
          parsed.downloads = r.medias
            .filter((m: { url?: string }) => Boolean(m.url))
            .map((m: { quality?: string; url: string; formattedSize?: string; extension?: string }) => ({
              label: [m.quality, m.extension?.toUpperCase(), m.formattedSize].filter(Boolean).join(' · ') || 'Download',
              url: m.url,
            }))
        } else if (Array.isArray(r.urls)) {
          parsed.downloads = r.urls.map((u: string | { url: string; label?: string }, idx: number) =>
            typeof u === 'string'
              ? { label: `Server ${idx + 1}`, url: u }
              : { label: u.label || `Server ${idx + 1}`, url: u.url }
          )
        }

        setMediaResult(parsed)
      } else {
        setMediaError(
          data?.result?.error ||
            'Gagal memproses URL media. Pastikan tautan valid, bersifat publik, dan coba lagi.'
        )
      }
    } catch {
      setMediaError('Terjadi kesalahan koneksi saat memproses unduhan.')
    } finally {
      setMediaLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto pb-12 space-y-8">
      <PageHeader
        title="Media Downloader"
        description="Unduh video tanpa watermark dan audio jernih dari berbagai platform sosial"
        action={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-[0.18em]">
            <Zap className="w-3.5 h-3.5" />
            Free Tool
          </span>
        }
      />

      {/* Form Input */}
      <div className="bg-white dark:bg-[#141414] p-4 sm:p-6 border border-zinc-300 dark:border-zinc-800">
        <form onSubmit={handleFetchMedia} className="space-y-4">
          <div className="relative flex items-center">
            <LinkIcon className="absolute left-4 w-4 h-4 text-zinc-400" />
            <input
              type="url"
              required
              placeholder="Tempel tautan video di sini (TikTok, Instagram, Twitter/X, YouTube)..."
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              className="w-full pl-11 pr-24 py-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-red-600 transition-colors"
            />
            <button
              type="button"
              onClick={handlePaste}
              className="absolute right-2.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 text-zinc-800 dark:text-zinc-200 hover:border-red-600 transition-colors cursor-pointer"
            >
              Tempel
            </button>
          </div>

          <button
            type="submit"
            disabled={mediaLoading || !mediaUrl.trim()}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-[0.16em] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {mediaLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses tautan...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Unduh Sekarang</span>
              </>
            )}
          </button>
        </form>

        {mediaError && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 border border-red-300 dark:border-red-900/40 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">{mediaError}</p>
          </div>
        )}
      </div>

      {/* Result Card */}
      {mediaResult && (
        <div className="bg-white dark:bg-[#141414] p-6 border border-zinc-300 dark:border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {mediaResult.cover && (
              <div className="w-full sm:w-44 aspect-video sm:aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-900 shrink-0 border border-zinc-300 dark:border-zinc-700">
                <img src={mediaResult.cover} alt="" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="inline-block px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-[0.14em]">
                Siap Diunduh
              </div>
              <h3 className="text-base font-bold text-zinc-950 dark:text-white line-clamp-3">
                {mediaResult.title}
              </h3>
              {mediaResult.author?.nickname && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Author: <span className="font-semibold text-zinc-900 dark:text-zinc-200">@{mediaResult.author.nickname}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            {mediaResult.hdVideoUrl && (
              <a
                href={mediaResult.hdVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.12em] transition-colors"
              >
                <Video className="w-4 h-4" />
                <span>Download Video (No WM)</span>
              </a>
            )}
            {mediaResult.videoUrl && mediaResult.videoUrl !== mediaResult.hdVideoUrl && (
              <a
                href={mediaResult.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:border-red-600 text-zinc-900 dark:text-zinc-200 text-xs font-bold uppercase tracking-[0.12em] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download Video SD</span>
              </a>
            )}
            {mediaResult.musicUrl && (
              <a
                href={mediaResult.musicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold uppercase tracking-[0.12em] transition-colors"
              >
                <Music className="w-4 h-4" />
                <span>Download Audio / MP3</span>
              </a>
            )}
            {mediaResult.downloads?.map((dl, idx) => (
              <a
                key={idx}
                href={dl.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:border-red-600 hover:text-red-600 text-zinc-900 dark:text-zinc-200 text-xs font-bold uppercase tracking-[0.1em] transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{dl.label}</span>
              </a>
            ))}
            {mediaResult.images?.map((imgUrl, idx) => (
              <a
                key={`img-${idx}`}
                href={imgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:border-red-600 hover:text-red-600 text-zinc-900 dark:text-zinc-200 text-xs font-bold uppercase tracking-[0.1em] transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Gambar {idx + 1}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Supported Platforms */}
      <div className="pt-4 text-center">
        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-4">
          Mendukung Berbagai Platform
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-700 dark:text-zinc-300">
          {['TikTok', 'Instagram', 'Twitter / X', 'YouTube', 'Facebook', 'Pinterest', 'BStation', 'Spotify'].map((p) => (
            <span key={p} className="px-3 py-1.5 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800">
              {p}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
