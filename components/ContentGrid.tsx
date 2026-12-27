'use client'

import { Heart, Play, Star, Loader2, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type { AnimeItem } from '@/lib/types'
import CardSkeleton from './CardSkeleton'

interface ContentGridProps {
  animes: AnimeItem[]
  onLike: (slug: string) => void
  likedAnimes: string[]
  loading?: boolean
  type: 'ongoing' | 'complete'
  hasMore?: boolean
  onLoadMore?: () => void
  variant?: 'default' | 'history'
  layout?: 'grid' | 'row'
}

function getBadge(anime: AnimeItem, isOngoing: boolean): { text: string; accent: boolean } {
  if (isOngoing && anime.current_episode)
    return { text: `${anime.current_episode}`, accent: true }
  if (anime.rating)
    return { text: anime.rating, accent: false }
  if (anime.total_episode)
    return { text: `${anime.total_episode}`, accent: true }
  return { text: 'Anime', accent: false }
}

export default function ContentGrid({
  animes,
  onLike,
  likedAnimes,
  loading = false,
  type,
  hasMore = false,
  onLoadMore,
  variant = 'default',
  layout = 'grid',
}: ContentGridProps) {
  const router = useRouter()
  const isOngoing = type === 'ongoing'

  const handleClick = (anime: AnimeItem) => {
    if (variant === 'history' && anime.lastEpisodeSlug) {
      router.push(`/anime/${anime.slug}/watch/${anime.lastEpisodeSlug}`)
    } else {
      router.push(`/anime/${anime.slug}`)
    }
  }

  const wrapperClass =
    layout === 'row'
      ? 'contents'
      : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4'

  const cardSizeClass =
    layout === 'row' ? 'w-[155px] sm:w-[175px] md:w-[190px] shrink-0' : ''

  return (
    <div className={layout === 'row' ? 'contents' : 'w-full'}>
      <div className={wrapperClass}>
        {loading && animes.length === 0
          ? Array.from({ length: layout === 'row' ? 6 : 12 }, (_, i) => (
              <div key={i} className={cardSizeClass}>
                <CardSkeleton />
              </div>
            ))
          : animes.map((anime, idx) => {
              const isLiked = likedAnimes.includes(anime.slug)
              const { text: badge, accent } = getBadge(anime, isOngoing)

              return (
                <article
                  key={`${anime.slug}-${idx}`}
                  onClick={() => handleClick(anime)}
                  className={`${cardSizeClass} group flex flex-col bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 hover:border-zinc-950 dark:hover:border-white transition-colors duration-200 cursor-pointer`}
                >
                  <div className="relative aspect-3/4 overflow-hidden bg-zinc-200 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                    <img
                      src={anime.poster || '/placeholder.svg'}
                      alt={anime.title}
                      onError={(e) => { e.currentTarget.src = '/placeholder.svg' }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/35">
                      <div className="w-10 h-10 bg-red-600 flex items-center justify-center">
                        <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                      </div>
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); onLike(anime.slug) }}
                      className="absolute top-1.5 right-1.5 md:top-2 md:right-2 min-w-9 min-h-9 md:min-w-0 md:min-h-0 flex items-center justify-center p-2 md:p-1.5 bg-black/75 hover:bg-red-600 transition-colors z-10 cursor-pointer"
                      aria-label={variant === 'history' ? 'Remove from history' : 'Toggle favorite'}
                    >
                      {variant === 'history' ? (
                        <Trash2 className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                      )}
                    </button>

                    <div
                      className={`absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${
                        accent ? 'bg-red-600' : 'bg-zinc-950/90'
                      }`}
                    >
                      {!accent && anime.rating && <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />}
                      <span className="truncate max-w-[95px]">{badge}</span>
                    </div>
                  </div>

                  {/* Swiss Editorial Metadata Footer */}
                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
                    <h3 className="font-bold text-zinc-950 dark:text-white text-xs line-clamp-2 leading-snug group-hover:text-red-600 transition-colors">
                      {anime.title}
                    </h3>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
                      {anime.lastEpisodeName || anime.release_day || anime.total_episode || 'Ongoing'}
                    </p>
                  </div>
                </article>
              )
            })}
      </div>

      {hasMore && onLoadMore && (
        <div className="flex justify-center mt-10">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white hover:border-red-600 disabled:opacity-50 transition-colors text-xs font-bold uppercase tracking-widest cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Muat Lebih Banyak'}
          </button>
        </div>
      )}
    </div>
  )
}
