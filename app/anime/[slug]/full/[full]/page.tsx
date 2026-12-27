import type { Metadata } from 'next'
import FullClientPage from './FullClientPage'
import { API } from '@/lib/constants'
import { SITE_NAME, SITE_URL, buildBreadcrumbJsonLd, slugToTitle } from '@/lib/seo'
import type { LengkapDetail } from '@/lib/types'

interface Props {
  params: Promise<{ slug: string; full: string }>
}

async function getFullTitle(full: string): Promise<string | null> {
  try {
    const res = await fetch(API.otakudesu.lengkap(full), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) return null
    const json = (await res.json()) as { result?: LengkapDetail }
    return json?.result?.title ?? null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, full } = await params
  const canonicalUrl = `${SITE_URL}/anime/${encodeURIComponent(slug)}/full/${encodeURIComponent(full)}`
  const fullTitle = (await getFullTitle(full)) || slugToTitle(full)
  const title = `Download ${fullTitle} Sub Indo Full Series`
  const description = `Download ${fullTitle} subtitle Indonesia full episode lengkap kualitas HD gratis di ${SITE_NAME}.`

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
  const { slug, full } = await params
  const fullTitle = (await getFullTitle(full)) || slugToTitle(full)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: slugToTitle(slug), path: `/anime/${encodeURIComponent(slug)}` },
        { name: fullTitle, path: `/anime/${encodeURIComponent(slug)}/full/${encodeURIComponent(full)}` },
      ]),
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FullClientPage slug={slug} full={full} />
    </>
  )
}
