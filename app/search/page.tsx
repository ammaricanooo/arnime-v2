import type { Metadata } from 'next'
import { Suspense } from 'react'
import SearchClient from './SearchClient'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Pencarian Anime & Komik',
  description: 'Cari judul anime Otakudesu dan komik Komiku subtitle Indonesia di NexNime.',
  alternates: { canonical: `${SITE_URL}/search` },
  robots: {
    index: false,
    follow: true,
  },
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchClient />
    </Suspense>
  )
}
