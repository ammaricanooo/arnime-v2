import type { Metadata } from 'next'
import HomeClient from './HomeClient'
import { SITE_NAME, SITE_URL } from '@/lib/seo'

const title = 'NexNime — Nonton Anime Sub Indo & Baca Komik Bahasa Indonesia'
const description =
  'Streaming anime subtitle Indonesia terbaru (ongoing & complete) dari Otakudesu dan baca komik manga, manhwa, manhua lengkap di NexNime.'

export const metadata: Metadata = {
  title: {
    absolute: title,
  },
  description,
  alternates: { canonical: SITE_URL },
  openGraph: {
    title,
    description,
    url: SITE_URL,
    type: 'website',
    siteName: SITE_NAME,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${SITE_URL}/#homepage`,
  url: SITE_URL,
  name: 'Katalog Anime Sub Indo Terbaru',
  description,
  inLanguage: 'id-ID',
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <HomeClient />
    </>
  )
}
