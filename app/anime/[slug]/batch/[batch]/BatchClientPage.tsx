'use client'

import { useRouter } from 'next/navigation'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import type { BatchDetail } from '@/lib/types'
import { ArrowLeft, Download, Share2, Info, Box } from 'lucide-react'
import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'

interface BatchProps {
  slug: string
  batch: string
}

export default function BatchClientPage({ slug, batch: batchSlug }: BatchProps) {
  const router = useRouter()
  const [data, setData] = useState<BatchDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchBatch = async () => {
      setLoading(true)
      try {
        const res = await fetchJson<{ result: BatchDetail }>(API.otakudesu.batch(batchSlug))
        if (cancelled) return
        if (res?.result) {
          setData(res.result)
        } else {
          setError('Data batch tidak ditemukan')
        }
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Gagal memuat data batch')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void fetchBatch()
    return () => { cancelled = true }
  }, [slug, batchSlug])

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: data?.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        Swal.fire({ icon: 'success', title: 'Link copied', timer: 1000, showConfirmButton: false })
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
      <div className="text-center py-24 px-4">
        <div className="bg-red-50 dark:bg-red-950/20 text-red-600 p-8 inline-block max-w-md border border-red-200 dark:border-red-900/40">
          <Info className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-xl font-black uppercase tracking-tight mb-2">{error || 'Batch Not Found'}</h2>
          <button onClick={() => router.back()} className="bg-red-600 text-white px-6 py-2 text-xs font-bold uppercase tracking-[0.14em] mt-4 cursor-pointer">
            Kembali
          </button>
        </div>
      </div>
    )
  }

  const batchList = data.batch ?? []

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <button
        onClick={() => router.push(`/anime/${slug}`)}
        className="flex items-center gap-2 text-zinc-500 hover:text-red-600 font-bold uppercase tracking-[0.14em] transition-colors group mb-6 text-xs cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Kembali ke Detail Anime</span>
      </button>

      <div className="bg-white dark:bg-[#141414] p-6 md:p-8 border border-zinc-300 dark:border-zinc-800 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-2 text-white bg-red-600 w-fit px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]">
            <Box className="w-3.5 h-3.5" /> Batch Download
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

        {batchList.length === 0 ? (
          <p className="text-xs uppercase tracking-[0.14em] text-zinc-500 py-8 text-center">Belum ada tautan batch tersedia.</p>
        ) : (
          <div className="space-y-4">
            {batchList.map((item, i) => (
              <div key={i} className="p-5 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-300 dark:border-zinc-800">
                <h3 className="text-xs font-black uppercase tracking-[0.16em] text-red-600 mb-3 flex items-center gap-2">
                  <Download className="w-4 h-4" /> {item.resolution}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {item.downloads.map((dl, idx) => (
                    <a
                      key={idx}
                      href={dl.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 text-xs font-bold bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800 hover:border-red-600 hover:text-red-600 transition-colors text-center truncate"
                    >
                      {dl.provider.toUpperCase()}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
