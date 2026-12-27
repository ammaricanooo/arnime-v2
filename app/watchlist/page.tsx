import type { Metadata } from 'next'
import WatchlistClient from './WatchlistClient'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Watchlist',
  description: 'Daftar simpan anime dan komik Anda di NexNime.',
  alternates: { canonical: `${SITE_URL}/watchlist` },
  robots: { index: false, follow: false },
}

export default function WatchlistPage() {
  return <WatchlistClient />
}
