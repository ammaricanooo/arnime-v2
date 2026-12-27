'use client'

import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface MediaRowProps {
  title: string
  subtitle?: string
  children: React.ReactNode
}

export default function MediaRow({ title, subtitle, children }: MediaRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollBy = (direction: -1 | 1) => {
    const el = scrollRef.current
    if (!el) return
    const offset = Math.max(260, el.clientWidth * 0.75)
    el.scrollBy({ left: direction * offset, behavior: 'smooth' })
  }

  return (
    <section className="mb-10">
      <div className="flex items-end justify-between gap-4 border-b border-zinc-300 dark:border-zinc-800 pb-3 mb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600 mb-1">
            Pilihan Editor
          </p>
          <h2 className="text-lg md:text-xl font-black text-zinc-950 dark:text-white tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll left"
            className="p-1.5 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] hover:border-zinc-950 dark:hover:border-white text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll right"
            className="p-1.5 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#141414] hover:border-zinc-950 dark:hover:border-white text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 md:gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-1"
      >
        {children}
      </div>
    </section>
  )
}
