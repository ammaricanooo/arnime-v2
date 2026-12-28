import { cache } from 'react'
import { API } from './constants'
import type { AnimeDetail, ComicDetail, EpisodeDetail } from './types'

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://nexnime.ammaricano.id'
).replace(/\/+$/, '')
export const SITE_NAME = 'NexNime'

export function slugToTitle(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

export function cleanMetaText(text: string | undefined | null, fallback: string, maxLength = 160): string {
  const cleaned = text?.replace(/\s+/g, ' ').trim()
  if (!cleaned) return fallback
  if (cleaned.length <= maxLength) return cleaned
  return `${cleaned.slice(0, maxLength - 3).trimEnd()}...`
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SITE_URL}${item.path}`,
    })),
  }
}

async function fetchJsonSafe<T>(url: string, revalidate = 3600): Promise<T | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export const fetchAnimeDetailCached = cache(async (slug: string): Promise<AnimeDetail | null> => {
  const json = await fetchJsonSafe<{ result?: AnimeDetail }>(API.otakudesu.detail(slug))
  return json?.result ?? null
})

export const fetchEpisodeDetailCached = cache(async (episodeSlug: string): Promise<EpisodeDetail | null> => {
  const json = await fetchJsonSafe<{ result?: EpisodeDetail }>(API.otakudesu.episode(episodeSlug))
  return json?.result ?? null
})

export const fetchComicDetailCached = cache(async (slug: string): Promise<ComicDetail | null> => {
  const primary = await fetchJsonSafe<{ success?: boolean; result?: ComicDetail }>(API.komiku.detail(slug))
  if (primary?.result) return primary.result
  const fallback = await fetchJsonSafe<{ success?: boolean; result?: ComicDetail }>(
    API.komiku.detail(API.komiku.comicUrl(slug))
  )
  return fallback?.result ?? null
})
