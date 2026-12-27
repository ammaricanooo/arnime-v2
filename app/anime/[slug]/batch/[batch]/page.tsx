import type { Metadata } from 'next'
import BatchClientPage from './BatchClientPage'
import { API } from '@/lib/constants'
import { SITE_NAME, SITE_URL, buildBreadcrumbJsonLd, slugToTitle } from '@/lib/seo'
import type { BatchDetail } from '@/lib/types'

interface Props {
  params: Promise<{ slug: string; batch: string }>
}

async function getBatchTitle(batch: string): Promise<string | null> {
  try {
    const res = await fetch(API.otakudesu.batch(batch), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) return null
    const json = (await res.json()) as { result?: BatchDetail }
    return json?.result?.title ?? null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, batch } = await params
  const canonicalUrl = `${SITE_URL}/anime/${encodeURIComponent(slug)}/batch/${encodeURIComponent(batch)}`
  const batchTitle = (await getBatchTitle(batch)) || slugToTitle(batch)
  const title = `Download ${batchTitle} Sub Indo Batch`
  const description = `Download ${batchTitle} subtitle Indonesia paket batch lengkap kualitas HD gratis di ${SITE_NAME}.`

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      type: 'website',
      siteName: SITE_NAME,
    },
    twitter: {
      card: 'summary',
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug, batch } = await params
  const batchTitle = (await getBatchTitle(batch)) || slugToTitle(batch)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: slugToTitle(slug), path: `/anime/${encodeURIComponent(slug)}` },
        { name: batchTitle, path: `/anime/${encodeURIComponent(slug)}/batch/${encodeURIComponent(batch)}` },
      ]),
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BatchClientPage slug={slug} batch={batch} />
    </>
  )
}
