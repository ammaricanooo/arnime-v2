import type { Metadata } from 'next'
import FullClientPage from './FullClientPage'

interface Props {
  params: Promise<{ slug: string; full: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { full } = await params
  try {
    const res = await fetch(
      `https://api.ammaricano.id/api/otakudesu/lengkap/${encodeURIComponent(full)}`
    )
    const json = await res.json()
    const data = json?.result

    if (!data) return { title: 'Full Not Found - NexNime' }

    return {
      title: `${data.title} Sub Indo Full - NexNime`,
      description: `Download ${data.title} subtitle Indonesia full lengkap kualitas HD gratis di NexNime.`,
    }
  } catch {
    return { title: 'Download Anime Full - NexNime' }
  }
}

export default async function Page({ params }: Props) {
  const { slug, full } = await params
  return <FullClientPage slug={slug} full={full} />
}
