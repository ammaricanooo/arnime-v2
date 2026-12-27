import type { Metadata } from 'next'
import DownloadPageClient from './DownloadPageClient'
import { SITE_URL } from '@/lib/seo'

const title = 'Media Downloader — Unduh Video & Audio Gratis'
const description =
  'Unduh video tanpa watermark dan audio dari TikTok, Instagram, Twitter/X, YouTube, BStation, Pinterest, dan lainnya secara gratis di NexNime.'

export const metadata: Metadata = {
  title,
  description,
  keywords: ['video downloader', 'tiktok downloader tanpa watermark', 'instagram downloader', 'nexnime'],
  alternates: { canonical: `${SITE_URL}/download` },
  openGraph: {
    title: `${title} | NexNime`,
    description,
    url: `${SITE_URL}/download`,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: `${title} | NexNime`,
    description,
  },
}

export default function DownloadPage() {
  return <DownloadPageClient />
}
