import type { Metadata } from 'next'
import AnimeClientPage from './AnimeClientPage'
import { parseAnimeGenres, formatAnimeStudio } from '@/lib/types'
import {
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  cleanMetaText,
  fetchAnimeDetailCached,
  slugToTitle,
} from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const canonicalUrl = `${SITE_URL}/anime/${encodeURIComponent(slug)}`
  const anime = await fetchAnimeDetailCached(slug)

  if (!anime) {
    const fallbackTitle = `${slugToTitle(slug)} Sub Indo`
    return {
      title: fallbackTitle,
      description: `Nonton anime ${slugToTitle(slug)} subtitle Indonesia gratis di NexNime.`,
      alternates: { canonical: canonicalUrl },
    }
  }

  const displayTitle = anime.title || slugToTitle(slug)
  const title = `${displayTitle} Sub Indo`
  const description = cleanMetaText(
    anime.synopsis,
    `Nonton anime ${displayTitle} subtitle Indonesia (${anime.status || 'Streaming'}) kualitas HD gratis di ${SITE_NAME}.`
  )
  const genreNames = parseAnimeGenres(anime.genre).map((g) => g.name)
  const studioName = formatAnimeStudio(anime.studio)

  return {
    title,
    description,
    keywords: [
      displayTitle,
      `${displayTitle} sub indo`,
      `nonton ${displayTitle}`,
      ...(anime.japanese ? [anime.japanese] : []),
      ...(studioName !== '—' ? [studioName] : []),
      ...genreNames.slice(0, 6),
      'otakudesu',
      'nexnime',
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: 'video.tv_show',
      siteName: SITE_NAME,
      images: anime.poster ? [{ url: anime.poster, alt: displayTitle }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: anime.poster ? [anime.poster] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const anime = await fetchAnimeDetailCached(slug)
  const animeUrl = `${SITE_URL}/anime/${encodeURIComponent(slug)}`

  const scoreNum = anime?.score ? Number.parseFloat(String(anime.score)) : Number.NaN
  const episodeCount = anime?.total_episode ? Number.parseInt(String(anime.total_episode), 10) : Number.NaN
  const studioName = anime?.studio ? formatAnimeStudio(anime.studio) : ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: anime?.title || slugToTitle(slug), path: `/anime/${encodeURIComponent(slug)}` },
      ]),
      ...(anime
        ? [
            {
              '@type': 'TVSeries',
              '@id': animeUrl,
              url: animeUrl,
              name: anime.title,
              ...(anime.japanese ? { alternateName: anime.japanese } : {}),
              description: cleanMetaText(anime.synopsis, `Streaming anime ${anime.title} sub indo di ${SITE_NAME}.`, 300),
              image: anime.poster,
              inLanguage: 'id',
              genre: parseAnimeGenres(anime.genre).map((g) => g.name),
              ...(Number.isFinite(episodeCount) && episodeCount > 0 ? { numberOfEpisodes: episodeCount } : {}),
              ...(studioName && studioName !== '—'
                ? { productionCompany: { '@type': 'Organization', name: studioName } }
                : {}),
              ...(anime.release_date ? { datePublished: anime.release_date } : {}),
              ...(Number.isFinite(scoreNum) && scoreNum > 0
                ? {
                    aggregateRating: {
                      '@type': 'AggregateRating',
                      ratingValue: scoreNum,
                      bestRating: 10,
                      worstRating: 1,
                    },
                  }
                : {}),
            },
          ]
        : []),
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AnimeClientPage slug={slug} />
    </>
  )
}
