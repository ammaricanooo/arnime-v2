import type { Metadata } from 'next'
import ComicHomeClient from './ComicHomeClient'
import { SITE_NAME, SITE_URL, buildBreadcrumbJsonLd } from '@/lib/seo'

const title = 'Baca Komik Sub Indo — Manga, Manhwa & Manhua'
const description =
  'Baca komik manga, manhwa, dan manhua bahasa Indonesia terlengkap dan terbaru dari Komiku gratis di NexNime.'

export const metadata: Metadata = {
  title,
  description,
  keywords: ['baca komik sub indo', 'komiku', 'manga bahasa indonesia', 'manhwa sub indo', 'manhua', 'nexnime'],
  alternates: { canonical: `${SITE_URL}/comic` },
  openGraph: {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/comic`,
    type: 'website',
    siteName: SITE_NAME,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} | ${SITE_NAME}`,
    description,
  },
}

const COMIC_COLLECTION_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Komik', path: '/comic' },
    ]),
    {
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}/comic`,
      url: `${SITE_URL}/comic`,
      name: 'Koleksi Komik Bahasa Indonesia',
      description,
      inLanguage: 'id-ID',
    },
  ],
}

export default function ComicPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(COMIC_COLLECTION_JSON_LD) }}
      />
      <ComicHomeClient />
    </>
  )
}
