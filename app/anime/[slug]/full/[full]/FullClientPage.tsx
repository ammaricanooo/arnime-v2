'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft, Download, Share2, Info, Box } from 'lucide-react'
import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import type { LengkapDetail } from '@/lib/types'

export default function FullClientPage({ slug, full }: { slug: string; full: string }) {
  const router = useRouter()
  const [data, setData] = useState<LengkapDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchFullData = async () => {
      setLoading(true)
      try {
        const res = await fetchJson<{ result: LengkapDetail }>(API.otakudesu.lengkap(full))
        if (cancelled) return
        if (res?.result?.lengkap) {
          setData(res.result)
        } else {
          setError('Data lengkap tidak ditemukan')
        }
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Gagal memuat data')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void fetchFullData()
    return () => { cancelled = true }
  }, [full])

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: data?.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        Swal.fire({ icon: 'success', title: 'Link copied', toast: true, position: 'top-end', timer: 2000, showConfirmButton: false })
      }
    } catch {
      // share cancelled
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 text-center">
        <div className="inline-block animate-spin mb-4"><Box className="w-8 h-8 text-red-600" /></div>
        <p className="font-bold text-zinc-400 uppercase tracking-[0.2em] text-xs">Loading...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto py-24 text-center">
        <Info className="w-12 h-12 mx-auto text-red-600 mb-4" />
        <h2 className="text-xl font-black uppercase tracking-tight mb-2">Data Kosong</h2>
        <p className="text-zinc-500 mb-6 text-sm">{error}</p>
        <button onClick={() => router.push(`/anime/${slug}`)} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.14em] cursor-pointer">
          Kembali
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <button
        onClick={() => router.push(`/anime/${slug}`)}
        className="flex items-center gap-2 text-zinc-500 hover:text-red-600 font-bold uppercase tracking-[0.14em] transition-colors group mb-6 text-xs cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Kembali ke Detail Anime</span>
      </button>

      <div className="bg-white dark:bg-[#141414] p-6 md:p-8 border border-zinc-300 dark:border-zinc-800 space-y-8">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2 text-white bg-red-600 w-fit px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]">
            <Download className="w-3.5 h-3.5" /> Complete Episode List
          </div>
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-bold uppercase tracking-[0.12em] hover:border-red-600 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" /> Bagikan
          </button>
        </div>

        <h1 className="text-2xl md:text-3xl font-black leading-tight tracking-tight text-zinc-950 dark:text-white">
          {data.title}
        </h1>

        <div className="space-y-6">
          {(data.lengkap ?? []).map((item, i) => (
            <div key={i} className="p-5 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-300 dark:border-zinc-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </h3>
                <span className="w-fit bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 uppercase tracking-[0.12em] shrink-0">
                  {item.resolution}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {item.downloads.map((dl, idx) => (
                  <a
                    key={idx}
                    href={dl.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 text-xs font-bold bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 hover:border-red-600 hover:text-red-600 transition-colors text-center truncate"
                  >
                    <span className="uppercase">{dl.provider}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
