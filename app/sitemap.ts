import type { MetadataRoute } from 'next'
import { API } from '@/lib/constants'
import { SITE_URL } from '@/lib/seo'
import type { AnimeItem, Comic } from '@/lib/types'

export const revalidate = 3600

async function safeFetchList<T>(url: string): Promise<T[]> {
  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    })
    if (!res.ok) return []
    const json = (await res.json()) as { result?: T[] }
    return Array.isArray(json?.result) ? json.result : []
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${SITE_URL}/comic`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE_URL}/schedule`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${SITE_URL}/download`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
  ]

  const [ongoing, complete, comicLatest, comicHot] = await Promise.all([
    safeFetchList<AnimeItem>(API.otakudesu.list('ongoing', 1)),
    safeFetchList<AnimeItem>(API.otakudesu.list('complete', 1)),
    safeFetchList<Comic>(API.komiku.latest(1)),
    safeFetchList<Comic>(API.komiku.hot(1)),
  ])

  const animeSlugs = new Set<string>()
  for (const item of [...ongoing, ...complete]) {
    if (item.slug) animeSlugs.add(item.slug)
  }

  const comicSlugs = new Set<string>()
  for (const item of [...comicLatest, ...comicHot]) {
    const slug = item.slug || item.link?.split('/').filter(Boolean).pop()
    if (slug) comicSlugs.add(slug)
  }

  const animeRoutes: MetadataRoute.Sitemap = Array.from(animeSlugs).map((slug) => ({
    url: `${SITE_URL}/anime/${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.8,
  }))

  const comicRoutes: MetadataRoute.Sitemap = Array.from(comicSlugs).map((slug) => ({
    url: `${SITE_URL}/comic/${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.8,
  }))

  return [...staticRoutes, ...animeRoutes, ...comicRoutes]
}
