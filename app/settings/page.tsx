'use client'

import { Moon, Sun, Monitor, Palette, Image as ImageIcon, Sparkles } from 'lucide-react'
import { useTheme } from '@/lib/ThemeProvider'
import { useComicGap } from '@/lib/useComicGap'
import PageHeader from '@/components/ui/PageHeader'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { comicGap, updateComicGap } = useComicGap()

  const themeOptions = [
    { value: 'dark', label: 'Dark (Editorial)', icon: Moon },
    { value: 'light', label: 'Light (Paper)', icon: Sun },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="Settings"
        description="Sesuaikan tema tampilan dan pengalaman membaca komik"
      />

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-red-600 font-bold uppercase text-[10px] tracking-[0.18em]">
          <Palette className="w-3.5 h-3.5" /> Tampilan
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 border border-zinc-300 dark:border-zinc-800 divide-y sm:divide-y-0 sm:divide-x divide-zinc-300 dark:divide-zinc-800 bg-white dark:bg-[#141414]">
          {themeOptions.map((option) => {
            const IconComponent = option.icon
            const isSelected = theme === option.value

            return (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`group p-5 transition-colors text-left cursor-pointer ${
                  isSelected
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900'
                }`}
              >
                <IconComponent className={`w-5 h-5 mb-3 transition-colors ${isSelected ? 'text-white' : 'text-zinc-400'}`} />
                <span className={`block font-bold text-xs uppercase tracking-[0.14em] ${isSelected ? 'text-white' : 'text-zinc-900 dark:text-white'}`}>
                  {option.label}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-red-600 font-bold uppercase text-[10px] tracking-[0.18em]">
          <Sparkles className="w-3.5 h-3.5" /> Preferensi Pembaca Komik
        </div>

        <div className="bg-white dark:bg-[#141414] p-5 border border-zinc-300 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 shrink-0">
              <ImageIcon className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="font-bold text-sm uppercase tracking-[0.06em] text-zinc-950 dark:text-white">Jarak Antar Gambar</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Tambahkan jarak antar halaman komik agar lebih nyaman dibaca
              </p>
            </div>
          </div>

          <button
            onClick={() => updateComicGap(!comicGap)}
            role="switch"
            aria-checked={comicGap}
            aria-label="Toggle comic image spacing"
            className={`relative shrink-0 inline-flex h-7 w-13 items-center border transition-colors duration-200 cursor-pointer ${
              comicGap ? 'bg-red-600 border-red-600' : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform bg-white transition-transform ${
                comicGap ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>
    </div>
  )
}
