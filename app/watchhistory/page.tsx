import type { Metadata } from 'next'
import WatchHistoryClient from './WatchHistoryClient'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Riwayat Tontonan & Bacaan',
  description: 'Lanjutkan menonton anime dan membaca komik dari riwayat terakhir Anda di NexNime.',
  alternates: { canonical: `${SITE_URL}/watchhistory` },
  robots: { index: false, follow: false },
}

export default function WatchHistoryPage() {
  return <WatchHistoryClient />
}
