'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/firebase'
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore'
import useAuth from '@/lib/useAuth'
import ContentGrid from '@/components/ContentGrid'
import ComicContentGrid from '@/components/ComicContentGrid'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { Loader2 } from 'lucide-react'
import { API } from '@/lib/constants'
import type { AnimeItem, Comic } from '@/lib/types'

interface RawHistory {
  userId: string
  slug: string
  comicSlug?: string
  title?: string
  poster?: string
  lastEpisodeName?: string
  lastEpisodeSlug?: string
  type?: string
  lastWatched: string
  id: string
}

interface ComicHistoryEntry {
  comicSlug: string
  title: string
  poster: string
  lastChapterSlug: string
  lastChapterName: string
  lastWatched: string
  docIds: string[]
}

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth()
  const [animes, setAnimes] = useState<AnimeItem[]>([])
  const [comicEntries, setComicEntries] = useState<ComicHistoryEntry[]>([])
  const [fetching, setFetching] = useState(false)

  useEffect(() => {
    if (authLoading || !user) return

    let cancelled = false

    async function loadHistory() {
      setFetching(true)
      try {
        const snap = await getDocs(
          query(
            collection(db, 'history'),
            where('userId', '==', user!.uid),
            orderBy('lastWatched', 'desc')
          )
        )
        if (cancelled) return
        const all = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as RawHistory)

        setAnimes(
          all
            .filter((h) => h.type !== 'comic')
            .map((h) => ({
              title: h.title ?? '',
              slug: h.slug,
              poster: h.poster ?? '',
              newest_release_date: '',
              lastEpisodeName: h.lastEpisodeName,
              lastEpisodeSlug: h.lastEpisodeSlug,
            }))
        )

        const comicRaw = all.filter((h) => h.type === 'comic')
        const grouped = new Map<string, ComicHistoryEntry>()
        for (const h of comicRaw) {
          const cSlug = h.comicSlug ?? h.slug
          if (!grouped.has(cSlug)) {
            grouped.set(cSlug, {
              comicSlug: cSlug,
              title: h.title ?? 'Comic',
              poster: h.poster ?? '',
              lastChapterSlug: h.slug,
              lastChapterName: h.lastEpisodeName ?? h.slug,
              lastWatched: h.lastWatched,
              docIds: [h.id],
            })
          } else {
            grouped.get(cSlug)!.docIds.push(h.id)
          }
        }
        setComicEntries(Array.from(grouped.values()))
      } catch {
        // ignored
      } finally {
        if (!cancelled) setFetching(false)
      }
    }

    void loadHistory()
    return () => { cancelled = true }
  }, [user, authLoading])

  const removeAnime = async (slug: string) => {
    if (!user) return
    await deleteDoc(doc(db, 'history', `${user.uid}_${slug}`)).catch(() => {})
    setAnimes((prev) => prev.filter((a) => a.slug !== slug))
  }

  const removeComic = async (comicSlug: string) => {
    if (!user) return
    const entry = comicEntries.find((e) => e.comicSlug === comicSlug)
    if (!entry) return
    await Promise.all(entry.docIds.map((id) => deleteDoc(doc(db, 'history', id)).catch(() => {}))).catch(() => {})
    setComicEntries((prev) => prev.filter((e) => e.comicSlug !== comicSlug))
  }

  const comicGridItems: Comic[] = comicEntries.map((e) => ({
    title: e.title,
    slug: e.comicSlug,
    link: API.komiku.comicUrl(e.comicSlug),
    image: e.poster,
    thumb: e.poster,
    chapter: e.lastChapterName,
    latest_chapter: e.lastChapterName,
  }))

  if (authLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-red-600" />
      </div>
    )
  }

  if (!user) {
    return (
      <EmptyState
        image="/Forbidden.png"
        title="Watch History"
        description="Please sign in to see your watch history."
      />
    )
  }

  return (
    <div>
      <PageHeader title="Watch History" description="Your recently watched anime and comics" />

      {fetching ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-5 h-5 animate-spin text-red-600" />
        </div>
      ) : animes.length === 0 && comicEntries.length === 0 ? (
        <EmptyState image="/NotFound.png" description="Your watch history is empty." />
      ) : (
        <div className="space-y-10">
          {animes.length > 0 && (
            <section>
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-5">
                Anime ({animes.length})
              </h2>
              <ContentGrid
                animes={animes}
                onLike={removeAnime}
                likedAnimes={animes.map((a) => a.slug)}
                type="ongoing"
                hasMore={false}
                variant="history"
              />
            </section>
          )}
          {comicEntries.length > 0 && (
            <section>
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-zinc-900 dark:text-white border-b border-zinc-300 dark:border-zinc-800 pb-2.5 mb-5">
                Comics ({comicEntries.length})
              </h2>
              <ComicContentGrid
                comics={comicGridItems}
                onLike={removeComic}
                likedComics={comicGridItems.map((c) => c.slug || c.link.split('/').filter(Boolean).pop() || '')}
                hasMore={false}
                variant="history"
              />
            </section>
          )}
        </div>
      )}
    </div>
  )
}
