import type { Metadata } from 'next'
import SettingsClient from './SettingsClient'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Pengaturan Tampilan & Pembaca',
  description: 'Atur tema tampilan gelap/terang dan preferensi pembaca komik di NexNime.',
  alternates: { canonical: `${SITE_URL}/settings` },
  robots: { index: false, follow: false },
}

export default function SettingsPage() {
  return <SettingsClient />
}
