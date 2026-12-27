'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface GenreFilterProps {
  genres: string[]
  selectedGenre: string
  onSelectGenre: (genre: string) => void
}

export default function GenreFilter({ genres, selectedGenre, onSelectGenre }: GenreFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const label = selectedGenre === 'All' ? 'Semua Genre' : selectedGenre

  return (
    <div ref={ref} className="relative w-48">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white hover:border-zinc-950 dark:hover:border-white transition-colors focus:outline-none text-xs font-bold uppercase tracking-wider cursor-pointer"
      >
        <span className="truncate">{label}</span>
        <ChevronDown
          className={`w-4 h-4 text-zinc-400 transition-transform shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-1 w-full bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 shadow-2xl z-50 overflow-hidden">
          <div className="max-h-60 overflow-y-auto custom-scroll divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => { onSelectGenre(genre); setIsOpen(false) }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer ${
                  selectedGenre === genre
                    ? 'bg-red-600 text-white font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5'
                }`}
              >
                {genre === 'All' ? 'Semua Genre' : genre}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
