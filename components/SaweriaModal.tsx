'use client'

import { useEffect, useRef, useState } from 'react'
import { X, Coffee, ArrowUpRight } from 'lucide-react'

const SAWERIA_URL = 'https://saweria.co/ammaricano'
const STORAGE_KEY = 'nexnime-saweria-dismissed'

export default function SaweriaModal() {
  const [open, setOpen] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return
    } catch {
      return
    }
    const timer = setTimeout(() => setOpen(true), 450)
    return () => clearTimeout(timer)
  }, [])

  const close = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore storage errors
    }
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) close()
      }}
      className="fixed inset-0 z-90 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saweria-modal-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 shadow-2xl overflow-hidden">
        {/* Top Swiss Red Header Strip */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-red-600 text-white">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
              Dukungan · Saweria
            </span>
          </div>
          <button
            onClick={close}
            className="p-1 hover:bg-black/20 transition-colors cursor-pointer"
            aria-label="Tutup modal Saweria"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <h2
              id="saweria-modal-title"
              className="text-xl sm:text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white leading-tight"
            >
              Dukung Nex<span className="text-red-600">Nime</span> Terus Online
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Suka nonton anime dan baca komik di sini? Traktir developer lewat Saweria untuk membantu biaya server dan pengembangan fitur baru.
            </p>
          </div>

          <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                Link Saweria
              </p>
              <p className="text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                saweria.co/ammaricano
              </p>
            </div>
            <span className="px-2 py-0.5 bg-red-600/15 text-red-600 text-[10px] font-bold uppercase tracking-[0.12em] shrink-0">
              Sukarela
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <a
              href={SAWERIA_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors"
            >
              <span>Dukung Sekarang</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              onClick={close}
              className="py-3 px-4 bg-white dark:bg-[#0c0c0c] border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-zinc-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              Nanti Saja
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
