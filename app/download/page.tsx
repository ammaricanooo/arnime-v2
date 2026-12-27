import type { Metadata } from 'next'
import DownloadPageClient from './DownloadPageClient'

export const metadata: Metadata = {
  title: 'Media Downloader',
  description: 'Unduh video dan audio dari berbagai platform tanpa watermark di NexNime.',
}

export default function DownloadPage() {
  return <DownloadPageClient />
}
