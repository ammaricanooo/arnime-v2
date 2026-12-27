import type { Metadata } from 'next'
import ComicDetailClientPage from './ComicDetailClientPage'
import {
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  cleanMetaText,
  fetchComicDetailCached,
  slugToTitle,
} from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const canonicalUrl = `${SITE_URL}/comic/${encodeURIComponent(slug)}`
  const comic = await fetchComicDetailCached(slug)

  if (!comic) {
    const fallbackTitle = `Baca Komik ${slugToTitle(slug)} Bahasa Indonesia`
    return {
      title: fallbackTitle,
      description: `Baca komik ${slugToTitle(slug)} chapter terbaru bahasa Indonesia gratis di ${SITE_NAME}.`,
      alternates: { canonical: canonicalUrl },
    }
  }

  const title = `Baca Komik ${comic.title} Bahasa Indonesia`
  const description = cleanMetaText(
    comic.description,
    `Baca ${comic.type || 'komik'} ${comic.title} subtitle Indonesia (${comic.status || 'Terbaru'}) gratis di ${SITE_NAME}.`
  )

  return {
    title,
    description,
    keywords: [
      comic.title,
      `baca ${comic.title}`,
      `${comic.title} bahasa indonesia`,
      ...(comic.alt_title ? [comic.alt_title] : []),
      ...(comic.author ? [comic.author] : []),
      ...(comic.genres ?? []).slice(0, 6),
      'komiku',
      'nexnime',
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: 'book',
      siteName: SITE_NAME,
      images: comic.thumbnail ? [{ url: comic.thumbnail, alt: comic.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: comic.thumbnail ? [comic.thumbnail] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const comic = await fetchComicDetailCached(slug)
  const comicUrl = `${SITE_URL}/comic/${encodeURIComponent(slug)}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Komik', path: '/comic' },
        { name: comic?.title || slugToTitle(slug), path: `/comic/${encodeURIComponent(slug)}` },
      ]),
      ...(comic
        ? [
            {
              '@type': 'ComicSeries',
              '@id': comicUrl,
              url: comicUrl,
              name: comic.title,
              ...(comic.alt_title ? { alternateName: comic.alt_title } : {}),
              description: cleanMetaText(
                comic.description,
                `Baca komik ${comic.title} bahasa Indonesia di ${SITE_NAME}.`,
                300
              ),
              image: comic.thumbnail,
              inLanguage: 'id',
              ...(comic.author ? { author: { '@type': 'Person', name: comic.author } } : {}),
              ...(comic.genres && comic.genres.length > 0 ? { genre: comic.genres } : {}),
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
      <ComicDetailClientPage />
    </>
  )
}
