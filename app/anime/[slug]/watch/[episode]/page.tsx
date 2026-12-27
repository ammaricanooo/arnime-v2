import type { Metadata } from 'next'
import WatchClientPage from './WatchClientPage'
import {
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  fetchAnimeDetailCached,
  fetchEpisodeDetailCached,
  slugToTitle,
} from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string; episode: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, episode } = await params
  const canonicalUrl = `${SITE_URL}/anime/${encodeURIComponent(slug)}/watch/${encodeURIComponent(episode)}`
  const [ep, anime] = await Promise.all([
    fetchEpisodeDetailCached(episode),
    fetchAnimeDetailCached(slug),
  ])

  const epTitle = ep?.title || slugToTitle(episode)
  const title = `Nonton ${epTitle} Sub Indo`
  const description = `Streaming anime ${epTitle}${anime?.title ? ` (${anime.title})` : ''} subtitle Indonesia kualitas HD gratis di ${SITE_NAME}.`
  const image = anime?.poster

  return {
    title,
    description,
    keywords: [epTitle, ...(anime?.title ? [anime.title, `${anime.title} sub indo`] : []), 'streaming anime', 'nexnime'],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: 'video.episode',
      siteName: SITE_NAME,
      images: image ? [{ url: image, alt: epTitle }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug, episode } = await params
  const [ep, anime] = await Promise.all([
    fetchEpisodeDetailCached(episode),
    fetchAnimeDetailCached(slug),
  ])

  const watchUrl = `${SITE_URL}/anime/${encodeURIComponent(slug)}/watch/${encodeURIComponent(episode)}`
  const epTitle = ep?.title || slugToTitle(episode)
  const animeTitle = anime?.title || slugToTitle(slug)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: animeTitle, path: `/anime/${encodeURIComponent(slug)}` },
        { name: epTitle, path: `/anime/${encodeURIComponent(slug)}/watch/${encodeURIComponent(episode)}` },
      ]),
      {
        '@type': 'TVEpisode',
        '@id': watchUrl,
        url: watchUrl,
        name: epTitle,
        inLanguage: 'id',
        ...(anime?.poster ? { image: anime.poster } : {}),
        partOfSeries: {
          '@type': 'TVSeries',
          name: animeTitle,
          url: `${SITE_URL}/anime/${encodeURIComponent(slug)}`,
        },
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WatchClientPage slug={slug} episode={episode} />
    </>
  )
}
