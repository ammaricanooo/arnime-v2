'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { fetchJson } from '@/lib/fetchJson'
import { API } from '@/lib/constants'
import type { ScheduleDay } from '@/lib/types'
import { Calendar, ChevronRight, Info } from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'

const ScheduleSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="space-y-2 border-b border-zinc-300 dark:border-zinc-800 pb-4">
      <div className="h-3 w-28 bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-8 w-52 bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-64 bg-zinc-200 dark:bg-zinc-800" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="border border-zinc-300 dark:border-zinc-800 overflow-hidden bg-white dark:bg-[#141414]">
          <div className="h-12 bg-zinc-200 dark:bg-zinc-800" />
          <div className="p-4 space-y-3">
            <div className="h-4 bg-zinc-200 dark:bg-zinc-800 w-full" />
            <div className="h-4 bg-zinc-200 dark:bg-zinc-800 w-5/6" />
            <div className="h-4 bg-zinc-200 dark:bg-zinc-800 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  </div>
)

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

export default function SchedulePage() {
  const router = useRouter()
  const [schedule, setSchedule] = useState<ScheduleDay[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const todayName = DAYS_ID[new Date().getDay()]

  useEffect(() => {
    let cancelled = false

    const fetchSchedule = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchJson<{ result: ScheduleDay[] }>(API.otakudesu.schedule)
        if (cancelled) return
        if (data?.result && Array.isArray(data.result)) {
          setSchedule(data.result)
        } else {
          setError('Unable to load schedule')
        }
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load schedule')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void fetchSchedule()
    return () => { cancelled = true }
  }, [])

  if (loading) return <ScheduleSkeleton />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="bg-white dark:bg-[#141414] p-8 border border-zinc-300 dark:border-zinc-800">
          <Info className="w-10 h-10 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-black uppercase tracking-tight text-zinc-950 dark:text-white mb-2">{error}</h2>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2.5 bg-red-600 text-white text-xs font-bold uppercase tracking-[0.14em] hover:bg-red-700 transition-colors cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Jadwal Rilis"
        description="Pantau update anime Otakudesu setiap harinya"
      />

      {schedule.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-[#141414] border border-zinc-300 dark:border-zinc-800">
          <p className="text-zinc-500 font-bold uppercase tracking-[0.2em] text-xs">Data Kosong</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
          {schedule.map((day, idx) => {
            const isToday = day.hari.toLowerCase() === todayName.toLowerCase()
            return (
              <div
                key={idx}
                className={`flex flex-col bg-white dark:bg-[#141414] border overflow-hidden transition-colors ${
                  isToday
                    ? 'border-red-600'
                    : 'border-zinc-300 dark:border-zinc-800'
                }`}
              >
                <div className={`flex items-center justify-between px-5 py-3.5 border-b border-zinc-300 dark:border-zinc-800 ${isToday ? 'bg-red-600 text-white' : 'bg-zinc-950 text-white dark:bg-zinc-900'}`}>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-white/80" />
                    <h2 className="text-xs font-black uppercase tracking-[0.16em]">{day.hari}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {isToday && (
                      <span className="px-2 py-0.5 bg-white text-red-600 text-[10px] font-bold uppercase tracking-[0.12em]">
                        Hari Ini
                      </span>
                    )}
                    <span className="text-[11px] text-white/75 font-bold tabular-nums">{day.anime.length}</span>
                  </div>
                </div>

                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 max-h-80 overflow-y-auto custom-scroll">
                  {day.anime.length === 0 ? (
                    <div className="px-5 py-8 text-center">
                      <p className="text-xs uppercase tracking-[0.14em] text-zinc-400">Tidak ada jadwal</p>
                    </div>
                  ) : (
                    day.anime.map((anime, animeIdx) => (
                      <button
                        key={animeIdx}
                        onClick={() => router.push(`/anime/${anime.slug}`)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between group hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                      >
                        <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug pr-2">
                          {anime.judul}
                        </span>
                        <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
