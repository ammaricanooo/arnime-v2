'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

export interface SliderItem {
  slug: string
  title: string
  poster: string
  badge?: string
  badgeColor?: string
  subtitle?: string
  type: 'anime' | 'comic'
}

interface HeroSliderProps {
  items: SliderItem[]
  autoPlayMs?: number
}

export default function HeroSlider({ items, autoPlayMs = 6000 }: HeroSliderProps) {
  const [current, setCurrent] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)
  const [dragDelta, setDragDelta] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const router = useRouter()

  const count = items.length

  const go = useCallback(
    (dir: 1 | -1) => {
      setCurrent((i) => (i + dir + count) % count)
    },
    [count]
  )

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => go(1), autoPlayMs)
  }, [go, autoPlayMs])

  useEffect(() => {
    if (count < 2) return
    startTimer()
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [startTimer, count])

  const onDragStart = (clientX: number) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setIsDragging(true)
    setDragStart(clientX)
    setDragDelta(0)
  }

  const onDragMove = (clientX: number) => {
    if (!isDragging) return
    setDragDelta(clientX - dragStart)
  }

  const onDragEnd = () => {
    if (!isDragging) return
    setIsDragging(false)
    if (Math.abs(dragDelta) > 50) {
      go(dragDelta < 0 ? 1 : -1)
    }
    setDragDelta(0)
    startTimer()
  }

  if (count === 0) return null

  const item = items[current]
  const href = item.type === 'anime' ? `/anime/${item.slug}` : `/comic/${item.slug}`
  const issueNum = String(current + 1).padStart(2, '0')
  const totalNum = String(count).padStart(2, '0')

  return (
    <section
      className="relative w-full mb-10 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#111111] select-none overflow-hidden"
      onMouseDown={(e) => onDragStart(e.clientX)}
      onMouseMove={(e) => onDragMove(e.clientX)}
      onMouseUp={onDragEnd}
      onMouseLeave={onDragEnd}
      onTouchStart={(e) => onDragStart(e.touches[0].clientX)}
      onTouchMove={(e) => onDragMove(e.touches[0].clientX)}
      onTouchEnd={onDragEnd}
    >
      {/* Swiss Asymmetric Editorial Grid (image first on mobile, side-by-side on md+) */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[290px] sm:min-h-[340px] md:min-h-[380px]">
        {/* Left on desktop / bottom on mobile: Editorial Copy Column */}
        <div className="md:col-span-7 lg:col-span-8 p-4 sm:p-8 md:p-10 flex flex-col justify-between border-t md:border-t-0 md:border-r border-zinc-300 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-3 sm:pb-4">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold uppercase tracking-[0.2em]">
                {item.type === 'anime' ? 'Otakudesu' : 'Komiku'}
              </span>
              {item.badge && (
                <span className="px-2 py-0.5 border border-zinc-300 dark:border-zinc-700 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono font-bold text-zinc-400 tabular-nums">
              {issueNum} / {totalNum}
            </span>
          </div>

          <div className="py-4 sm:py-6 space-y-2 sm:space-y-3">
            <h2 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight text-zinc-950 dark:text-white leading-[1.1] line-clamp-2">
              {item.title}
            </h2>
            {item.subtitle && (
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 max-w-xl leading-relaxed">
                {item.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 sm:pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => router.push(href)}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-red-600 dark:hover:bg-red-600 dark:hover:text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              <span>{item.type === 'anime' ? 'Tonton Sekarang' : 'Baca Sekarang'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            {count > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); go(-1) }}
                  className="p-2.5 sm:p-2 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); go(1) }}
                  className="p-2.5 sm:p-2 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right on desktop / top on mobile: Crisp Poster Frame */}
        <div
          onClick={() => router.push(href)}
          className="order-first md:order-last md:col-span-5 lg:col-span-4 relative bg-zinc-200 dark:bg-zinc-900 overflow-hidden cursor-pointer h-52 sm:h-64 md:h-auto md:min-h-full group"
        >
          <img
            src={item.poster || '/placeholder.svg'}
            alt={item.title}
            onError={(e) => { e.currentTarget.src = '/placeholder.svg' }}
            className="w-full h-full object-cover max-h-[380px] transition-transform duration-500 group-hover:scale-105"
            draggable={false}
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/60 to-transparent pointer-events-none" />
          {count > 1 && (
            <div className="absolute bottom-3 left-3 right-3 flex gap-1">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setCurrent(i); startTimer() }}
                  className={`h-1 flex-1 transition-colors cursor-pointer ${
                    i === current ? 'bg-red-600' : 'bg-white/40 hover:bg-white/80'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
