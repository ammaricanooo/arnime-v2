'use client'

import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface BackButtonProps {
  href?: string
  label?: string
}

export default function BackButton({ href, label = 'Back' }: BackButtonProps) {
  const router = useRouter()

  const handleClick = () => {
    if (href) router.push(href)
    else router.back()
  }

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-2 px-3.5 py-2 border border-zinc-300 dark:border-zinc-700 bg-white/90 dark:bg-[#141414]/90 hover:border-zinc-950 dark:hover:border-white text-zinc-800 dark:text-zinc-100 font-bold text-xs uppercase tracking-[0.14em] transition-colors group cursor-pointer"
    >
      <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
      <span>{label}</span>
    </button>
  )
}
