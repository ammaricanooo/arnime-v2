'use client'

import Link from 'next/link'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'

export default function WatchlistPage() {
  return (
    <div>
      <PageHeader
        title="Watchlist"
        description="Daftar anime dan komik yang kamu simpan"
        action={
          <Link
            href="/favorites"
            className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors"
          >
            Buka Daftar Saya
          </Link>
        }
      />
      <EmptyState
        image="/NotFound.png"
        title="Gunakan Favorites"
        description="Semua anime dan komik yang kamu simpan tersedia di halaman Favorites."
      />
    </div>
  )
}
