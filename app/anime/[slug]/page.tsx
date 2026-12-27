import type { Metadata } from "next"
import AnimeClientPage from "./AnimeClientPage"
import { parseAnimeGenres, formatAnimeStudio } from "@/lib/types"

interface Props {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { slug } = await params

  try {
    const res = await fetch(
      `https://api.ammaricano.id/api/otakudesu/detail/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    )

    const json = await res.json()
    const anime = json?.result

    if (!anime) {
      return {
        title: "Anime not found - NexNime",
        description: "Anime tidak ditemukan di NexNime",
      }
    }

    const title = `${anime.title} Sub Indo - NexNime`
    const description =
      anime.synopsis?.replace(/\s+/g, " ").slice(0, 160) ||
      `Nonton anime ${anime.title} sub indo terbaru di NexNime`

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "video.tv_show",
        siteName: "NexNime",
        images: [
          {
            url: anime.poster,
            width: 1200,
            height: 630,
            alt: anime.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [anime.poster],
      },
    }
  } catch {
    return {
      title: "NexNime - Anime Detail",
      description: "Detail anime terbaru di NexNime",
    }
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params

  // Fetch for structured data
  let structuredData: object | null = null
  try {
    const res = await fetch(
      `https://api.ammaricano.id/api/otakudesu/detail/${encodeURIComponent(slug)}`,
      { cache: 'no-store' }
    )
    const json = await res.json()
    const anime = json?.result
    if (anime) {
      structuredData = {
        '@context': 'https://schema.org',
        '@type': 'TVSeries',
        name: anime.title,
        description: anime.synopsis?.slice(0, 300),
        image: anime.poster,
        genre: parseAnimeGenres(anime.genre).map((g) => g.name),
        numberOfEpisodes: anime.total_episode,
        productionCompany: anime.studio ? { '@type': 'Organization', name: formatAnimeStudio(anime.studio) } : undefined,
        datePublished: anime.release_date,
        aggregateRating: anime.score
          ? { '@type': 'AggregateRating', ratingValue: anime.score, bestRating: '10' }
          : undefined,
      }
    }
  } catch {
    // structured data is non-critical
  }

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <AnimeClientPage slug={slug} />
    </>
  )
}