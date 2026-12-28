'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Coffee } from 'lucide-react'

const SAWERIA_URL = 'https://saweria.co/ammaricano'

const FOOTER_LINKS = [
  { href: '/', label: 'Anime' },
  { href: '/comic', label: 'Komik' },
  { href: '/schedule', label: 'Jadwal Rilis' },
  { href: '/download', label: 'Downloader' },
  { href: '/search', label: 'Pencarian' },
]

export default function Footer() {
  const year = new Date().getFullYear()
  const textRef = useRef<SVGTextElement>(null)
  const [viewBox, setViewBox] = useState('0 0 860 155')

  useEffect(() => {
    let active = true
    const measure = () => {
      if (!active || !textRef.current) return
      const b = textRef.current.getBBox()
      if (b.width > 0 && b.height > 0) {
        setViewBox(`${b.x} ${b.y} ${b.width} ${b.height}`)
      }
    }

    const raf = requestAnimationFrame(measure)
    void document.fonts?.ready?.then(measure)
    return () => {
      active = false
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <footer className="border-t border-zinc-300 dark:border-zinc-800 bg-white dark:bg-[#0c0c0c] pb-20 md:pb-0 overflow-hidden">
      {/* Top Editorial Metadata Grid */}
      <div className="border-b border-zinc-300 dark:border-zinc-800">
        <div className="max-w-[1400px] mx-auto px-4 md:px-10 grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-300 dark:divide-zinc-800">
          <div className="md:col-span-6 py-8 md:pr-8 space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-4 bg-red-600" aria-hidden="true" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-600">
                Editorial Streaming &amp; Reader
              </span>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md leading-relaxed">
              Platform streaming anime subtitle Indonesia dari Otakudesu dan pembaca komik Komiku dalam tata letak editorial modern tanpa distraksi.
            </p>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-400 pt-1">
              © {year} NexNime · All rights reserved
            </p>
          </div>

          <div className="md:col-span-3 py-6 md:py-8 md:px-8 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              Navigasi
            </p>
            <ul className="space-y-2">
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-zinc-800 dark:text-zinc-200 hover:text-red-600 transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 py-6 md:py-8 md:pl-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                Dukungan
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Bantu operasional server agar NexNime tetap cepat dan nyaman digunakan.
              </p>
            </div>
            <a
              href={SAWERIA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-[0.14em] transition-colors"
            >
              <span className="flex items-center gap-2">
                <Coffee className="w-3.5 h-3.5" />
                Saweria
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Full-Width Symmetric Wordmark */}
      <div className="w-full px-4 md:px-10 pt-5 pb-4 md:pt-7 md:pb-6">
        <div className="flex items-end justify-between gap-2 mb-2 md:mb-3">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400">
            Index 01 — Anime &amp; Comic
          </span>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400">
            ID / {year}
          </span>
        </div>

        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="NEXNIME"
          className="w-full h-auto block select-none"
        >
          <text
            ref={textRef}
            x="0"
            y="150"
            fontSize="200"
            fontWeight="700"
            className="fill-zinc-950 dark:fill-white font-display uppercase"
          >
            NEX<tspan className="fill-red-600">NIME</tspan>
          </text>
        </svg>
      </div>
    </footer>
  )
}
