import type { Metadata } from 'next'
import FavoritesClient from './FavoritesClient'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Favorit Saya',
  description: 'Daftar anime dan komik favorit tersimpan di akun NexNime Anda.',
  alternates: { canonical: `${SITE_URL}/favorites` },
  robots: { index: false, follow: false },
}

export default function FavoritesPage() {
  return <FavoritesClient />
}
