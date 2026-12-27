'use client'

import { BookOpen, Loader2, Trash2, Heart } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type { Comic } from '@/lib/types'
import CardSkeleton from './CardSkeleton'

export type { Comic }

interface ComicContentGridProps {
  comics: Comic[]
  onLike?: (slug: string) => void
  likedComics?: string[]
  loading?: boolean
  hasMore?: boolean
  onLoadMore?: () => void
  variant?: 'default' | 'history'
  layout?: 'grid' | 'row'
}

function getSlug(comic: Comic): string {
  if (comic.slug) return comic.slug
  return comic.link.split('/').filter(Boolean).pop() ?? ''
}

export default function ComicContentGrid({
  comics,
  onLike = () => {},
  likedComics = [],
  loading = false,
  hasMore = false,
  onLoadMore,
  variant = 'default',
  layout = 'grid',
}: ComicContentGridProps) {
  const router = useRouter()

  const wrapperClass =
    layout === 'row'
      ? 'contents'
      : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4'

  const cardSizeClass =
    layout === 'row' ? 'w-[155px] sm:w-[175px] md:w-[190px] shrink-0' : ''

  return (
    <div className={layout === 'row' ? 'contents' : 'w-full'}>
      <div className={wrapperClass}>
        {loading && comics.length === 0
          ? Array.from({ length: layout === 'row' ? 6 : 12 }, (_, i) => (
              <div key={i} className={cardSizeClass}>
                <CardSkeleton />
              </div>
            ))
          : comics.map((comic, index) => {
              const slug = getSlug(comic)
              const poster = comic.image || comic.thumb || comic.thumbnail || '/placeholder.svg'
              const isLiked = likedComics.includes(slug)
              const badge =
                comic.time ||
                comic.update ||
                comic.latest_chapter ||
                comic.latestChapter ||
                comic.chapter

              return (
                <article
                  key={`${slug || comic.link}-${index}`}
                  onClick={() => slug && router.push(`/comic/${slug}`)}
                  className={`${cardSizeClass} group flex flex-col bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 hover:border-zinc-950 dark:hover:border-white transition-colors duration-200 cursor-pointer`}
                >
                  <div className="relative aspect-3/4 overflow-hidden bg-zinc-200 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                    <img
                      src={poster}
                      alt={comic.title}
                      onError={(e) => { e.currentTarget.src = '/placeholder.svg' }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/35">
                      <div className="w-10 h-10 bg-red-600 flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-white" />
                      </div>
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); if (slug) onLike(slug) }}
                      className="absolute top-1.5 right-1.5 md:top-2 md:right-2 min-w-9 min-h-9 md:min-w-0 md:min-h-0 flex items-center justify-center p-2 md:p-1.5 bg-black/75 hover:bg-red-600 transition-colors z-10 cursor-pointer"
                      aria-label={variant === 'history' ? 'Remove from history' : 'Toggle favorite'}
                    >
                      {variant === 'history' ? (
                        <Trash2 className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                      )}
                    </button>

                    {badge && (
                      <div className="absolute top-2 left-2 max-w-[70%] truncate px-2 py-0.5 bg-red-600 text-[10px] font-bold uppercase tracking-wider text-white">
                        {badge}
                      </div>
                    )}
                  </div>

                  {/* Swiss Editorial Metadata Footer */}
                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
                    <h3 className="font-bold text-zinc-950 dark:text-white text-xs line-clamp-2 leading-snug group-hover:text-red-600 transition-colors">
                      {comic.title}
                    </h3>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
                      {comic.genre || comic.type || 'Komiku'}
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
