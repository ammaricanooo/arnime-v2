import type { Metadata } from 'next'
import ChapterClientPage from './ChapterClientPage'
import {
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  fetchComicDetailCached,
  slugToTitle,
} from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string; chapterSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapterSlug } = await params
  const canonicalUrl = `${SITE_URL}/comic/${encodeURIComponent(slug)}/chapter/${encodeURIComponent(chapterSlug)}`
  const comic = await fetchComicDetailCached(slug)

  const comicTitle = comic?.title || slugToTitle(slug)
  const chapterLabel = slugToTitle(chapterSlug)
  const title = `Baca ${chapterLabel} — ${comicTitle}`
  const description = `Baca komik ${comicTitle} (${chapterLabel}) bahasa Indonesia gambar HD lengkap gratis di ${SITE_NAME}.`

  return {
    title,
    description,
    keywords: [comicTitle, chapterLabel, `baca ${comicTitle} sub indo`, 'komiku', 'nexnime'],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: 'article',
      siteName: SITE_NAME,
      images: comic?.thumbnail ? [{ url: comic.thumbnail, alt: comicTitle }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: comic?.thumbnail ? [comic.thumbnail] : undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug, chapterSlug } = await params
  const comic = await fetchComicDetailCached(slug)
  const comicTitle = comic?.title || slugToTitle(slug)
  const chapterLabel = slugToTitle(chapterSlug)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Komik', path: '/comic' },
        { name: comicTitle, path: `/comic/${encodeURIComponent(slug)}` },
        {
          name: chapterLabel,
          path: `/comic/${encodeURIComponent(slug)}/chapter/${encodeURIComponent(chapterSlug)}`,
        },
      ]),
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ChapterClientPage />
    </>
  )
}
