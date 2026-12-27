import type { Metadata } from 'next'
import ScheduleClient from './ScheduleClient'
import { SITE_NAME, SITE_URL, buildBreadcrumbJsonLd } from '@/lib/seo'

const title = 'Jadwal Rilis Anime Terbaru'
const description =
  'Jadwal tayang anime ongoing sub indo harian dari Otakudesu: Senin sampai Minggu terbaru di NexNime.'

export const metadata: Metadata = {
  title,
  description,
  keywords: ['jadwal rilis anime', 'jadwal anime ongoing', 'otakudesu schedule', 'nexnime'],
  alternates: { canonical: `${SITE_URL}/schedule` },
  openGraph: {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/schedule`,
    type: 'website',
    siteName: SITE_NAME,
  },
  twitter: {
    card: 'summary',
    title: `${title} | ${SITE_NAME}`,
    description,
  },
}

const SCHEDULE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Jadwal Rilis', path: '/schedule' },
    ]),
  ],
}

export default function SchedulePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEDULE_JSON_LD) }}
      />
      <ScheduleClient />
    </>
  )
}
