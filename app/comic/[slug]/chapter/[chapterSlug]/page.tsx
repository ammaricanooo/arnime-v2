"use client"

import { useParams, notFound } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, BookOpen, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { useComicGap } from "@/lib/useComicGap"
import useAuth from "@/lib/useAuth"
import { doc, setDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { API } from "@/lib/constants"
import BackButton from "@/components/ui/BackButton"
import type { ChapterData } from "@/lib/types"

const ChapterSkeleton = () => (
  <div className="max-w-2xl mx-auto animate-pulse space-y-2 px-0">
    {Array.from({ length: 5 }, (_, i) => (
      <div key={i} className="w-full bg-slate-200 dark:bg-slate-800" style={{ height: `${220 + (i % 3) * 60}px` }} />
    ))}
  </div>
)

function isChapterUrl(url: string | null | undefined, comicSlug?: string): boolean {
  if (!url) return false
  const extracted = extractChapterSlug(url)
  if (comicSlug && extracted === comicSlug) return false
  return url.includes('/baca/') || url.includes('-chapter-') || /\/ch-\d+/i.test(url)
}

function extractChapterSlug(url: string): string {
  return url.split('/').filter(Boolean).pop() ?? ''
}

export default function ComicChapterPage() {
  const params = useParams<{ slug: string; chapterSlug: string }>()
  const slug = params?.slug
  const chapterSlug = params?.chapterSlug
  const router = useRouter()
  const { user } = useAuth()
  const { comicGap } = useComicGap()
  const [chapter, setChapter] = useState<ChapterData | null>(null)
  const [comicTitle, setComicTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showNav, setShowNav] = useState(false)

  // Show floating nav after window scroll
  useEffect(() => {
    const onScroll = () => setShowNav(window.scrollY > 120)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!slug || !chapterSlug) return

    async function fetchChapter() {
      setLoading(true)
      setError(null)
      try {
        // Fetch chapter images directly using slug
        const [chapterRes, detailRes] = await Promise.allSettled([
          fetch(API.komiku.chapter(chapterSlug!)).then((r) => r.json()),
          fetch(API.komiku.detail(slug!)).then((r) => r.json()),
        ])

        let loadedChapter: ChapterData | null = null
        let title = ''
        let poster = ''

        if (detailRes.status === 'fulfilled' && detailRes.value?.success && detailRes.value?.result) {
          title = detailRes.value.result.title ?? ''
          poster = detailRes.value.result.thumbnail ?? ''
          setComicTitle(title)
        }

        if (chapterRes.status === 'fulfilled' && chapterRes.value?.success && chapterRes.value?.result) {
          loadedChapter = chapterRes.value.result
        } else if (detailRes.status === 'fulfilled' && detailRes.value?.result?.chapters) {
          // Fallback: look for chapter URL in detail response if slug lookup failed
          const found = detailRes.value.result.chapters.find((ch: { url: string; slug?: string }) => {
            const s = ch.slug || ch.url.split('/').filter(Boolean).pop()
            return s === chapterSlug
          })
          if (found?.url) {
            const fallbackRes = await fetch(API.komiku.chapter(found.url)).then((r) => r.json())
            if (fallbackRes?.success && fallbackRes?.result) {
              loadedChapter = fallbackRes.result
            }
          }
        }

        if (!loadedChapter || !loadedChapter.images || loadedChapter.images.length === 0) {
          setError('Gambar chapter tidak ditemukan atau gagal dimuat')
          return
        }

        setChapter(loadedChapter)

        // Save history in Firestore
        if (user && slug) {
          const historyKey = `${user.uid}_${slug}_${chapterSlug}`
          setDoc(
            doc(db, 'history', historyKey),
            {
              userId: user.uid,
              comicSlug: slug,
              slug: chapterSlug,
              title: title || loadedChapter.title || slug,
              poster: poster,
              lastEpisodeName: loadedChapter.title || chapterSlug,
              lastEpisodeSlug: chapterSlug,
              type: 'comic',
              lastWatched: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {})
        }
      } catch {
        setError('Gagal memuat chapter komik')
      } finally {
        setLoading(false)
      }
    }

    fetchChapter()
  }, [slug, chapterSlug, user])

  if (!slug || !chapterSlug) return notFound()
  if (loading) return <ChapterSkeleton />
  if (error || !chapter) return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-4 p-4">
      <AlertCircle className="w-12 h-12 text-red-500" />
      <p className="text-slate-700 dark:text-slate-300 font-bold">{error ?? 'Chapter not found'}</p>
      <BackButton href={`/comic/${slug}`} label="Kembali ke Detail Komik" />
    </div>
  )

  const hasPrev = isChapterUrl(chapter.prev, slug)
  const hasNext = isChapterUrl(chapter.next, slug)

  const navigate = (url: string | null) => {
    if (!url || !isChapterUrl(url, slug)) return
    const nextSlug = extractChapterSlug(url)
    if (nextSlug) {
      router.push(`/comic/${slug}/chapter/${nextSlug}`)
    }
  }

  const cleanChapterName = chapter.title || chapterSlug.replace(/-/g, ' ')

  return (
    <div className="relative max-w-2xl pb-24 -mx-3 md:mx-auto">
      {/* Top nav */}
      <div className="flex items-center justify-between px-3 pb-4 gap-3 border-b border-zinc-300 dark:border-zinc-800 mb-3">
        <BackButton href={`/comic/${slug}`} label="Detail" />

        <div className="text-center truncate max-w-[200px] sm:max-w-[300px]">
          <p className="text-xs font-bold text-zinc-950 dark:text-white truncate">{comicTitle || slug}</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400 truncate">{cleanChapterName}</p>
        </div>

        <div className="flex items-center border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 bg-white dark:bg-[#141414]">
          <button
            onClick={() => navigate(chapter.prev)}
            disabled={!hasPrev}
            className="p-2.5 text-zinc-700 dark:text-zinc-300 hover:text-red-600 transition-colors disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Previous chapter"
            title="Chapter Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate(chapter.next)}
            disabled={!hasNext}
            className="p-2.5 text-zinc-700 dark:text-zinc-300 hover:text-red-600 transition-colors disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Next chapter"
            title="Chapter Selanjutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chapter images */}
      <div className={comicGap ? 'space-y-2' : ''}>
        {chapter.images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`Halaman ${i + 1}`}
            className="w-full block bg-zinc-100 dark:bg-zinc-900"
            loading={i < 3 ? 'eager' : 'lazy'}
          />
        ))}
      </div>

      {/* Chapter End Navigation */}
      <div className="mt-8 px-4 py-6 text-center space-y-4 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 mx-3">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300">
          Selesai membaca · {cleanChapterName}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {hasPrev && (
            <button
              onClick={() => navigate(chapter.prev)}
              className="flex items-center gap-1.5 px-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:border-red-600 text-zinc-900 dark:text-zinc-200 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Prev Chapter
            </button>
          )}
          <button
            onClick={() => router.push(`/comic/${slug}`)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs font-bold uppercase tracking-[0.12em] hover:border-red-600 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-red-600" /> Daftar Chapter
          </button>
          {hasNext && (
            <button
              onClick={() => navigate(chapter.next)}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              Next Chapter <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Floating bottom nav — appears after scroll */}
      <div
        className={`fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm transition-all duration-300 ${
          showNav ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-1.5 bg-white/95 dark:bg-[#141414]/95 backdrop-blur-xl border border-zinc-300 dark:border-zinc-700">
          <button
            onClick={() => navigate(chapter.prev)}
            disabled={!hasPrev}
            className="flex items-center gap-1 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-zinc-800 dark:text-zinc-200 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>

          <div className="text-center px-2 min-w-0">
            <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-[0.18em] leading-none">Chapter</p>
            <p className="text-xs font-black text-red-600 truncate max-w-[120px] mt-0.5 tabular-nums">
              {chapterSlug.split('-').pop()}
            </p>
          </div>

          <button
            onClick={() => navigate(chapter.next)}
            disabled={!hasNext}
            className="flex items-center gap-1 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-zinc-800 dark:text-zinc-200 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
