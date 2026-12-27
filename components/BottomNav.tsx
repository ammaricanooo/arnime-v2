'use client'

import {
  House, GalleryVertical,
  MoreHorizontal, Calendar, History,
  Settings, Star, LogIn, LogOut, X, Download,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import useAuth from '@/lib/useAuth'
import { useAuthActions } from '@/lib/useAuthActions'
import LoginModal from './LoginModal'

interface BottomNavProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

const PRIMARY_ITEMS = [
  { id: 'home', label: 'Anime', icon: House },
  { id: 'schedule', label: 'Jadwal', icon: Calendar },
  { id: 'comic', label: 'Komik', icon: GalleryVertical },
  { id: 'watchhistory', label: 'Riwayat', icon: History },
]

const MORE_ITEMS = [
  { id: 'favorites', label: 'Favorit', icon: Star },
  { id: 'download', label: 'Unduh', icon: Download },
  { id: 'settings', label: 'Setelan', icon: Settings },
]

const MORE_IDS = new Set(MORE_ITEMS.map((i) => i.id))

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)

  const { user } = useAuth()
  const { busy, loginWith, logout } = useAuthActions(user)

  useEffect(() => {
    if (!drawerOpen) return
    const handler = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setDrawerOpen(false)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [drawerOpen])

  const handleSelect = (id: string) => {
    onTabChange(id)
    setDrawerOpen(false)
  }

  const isMoreActive = MORE_IDS.has(activeTab)

  return (
    <>
      {drawerOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-40"
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div
        ref={drawerRef}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className={`md:hidden fixed left-0 right-0 z-50 bg-[#f7f7f5] dark:bg-[#141414] border-t border-zinc-300 dark:border-zinc-800 shadow-2xl transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
        style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom))' }}
      >
        <div className="p-4">
          <div className="grid grid-cols-3 border border-zinc-300 dark:border-zinc-800 divide-x divide-zinc-300 dark:divide-zinc-800 mb-4 bg-white dark:bg-[#0c0c0c]">
            {MORE_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id
              return (
                <button
                  key={id}
                  onClick={() => handleSelect(id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 transition-colors ${
                    isActive
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider leading-none">{label}</span>
                </button>
              )
            })}
          </div>

          {user ? (
            <div className="flex items-center gap-3 pt-1">
              <img
                src={user.photoURL || '/default-avatar.svg'}
                alt="avatar"
                onError={(e) => { e.currentTarget.src = '/default-avatar.svg' }}
                className="w-9 h-9 object-cover shrink-0 border border-zinc-300 dark:border-zinc-700"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white truncate">
                  {user.displayName}
                </p>
                <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
              </div>
              <button
                onClick={() => { logout(); setDrawerOpen(false) }}
                disabled={busy}
                className="flex items-center gap-1.5 px-3 py-2 border border-red-600 text-red-600 text-[11px] font-bold uppercase tracking-wider hover:bg-red-600 hover:text-white transition-colors disabled:opacity-60 shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setLoginModalOpen(true); setDrawerOpen(false) }}
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              Masuk Akun
            </button>
          )}
        </div>
      </div>

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#f7f7f5]/95 dark:bg-[#0c0c0c]/95 backdrop-blur-sm border-t border-zinc-300 dark:border-zinc-800"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex h-16 divide-x divide-zinc-200/70 dark:divide-zinc-800/70">
          {PRIMARY_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                onClick={() => handleSelect(id)}
                className={`flex-1 flex flex-col items-center justify-center gap-1 relative transition-colors ${
                  isActive
                    ? 'text-red-600 dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-500'
                }`}
                aria-label={label}
              >
                {isActive && (
                  <span className="absolute top-0 left-0 right-0 h-0.5 bg-red-600" />
                )}
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider leading-none">{label}</span>
              </button>
            )
          })}

          <button
            onClick={() => setDrawerOpen((v) => !v)}
            className={`flex-1 flex flex-col items-center justify-center gap-1 relative transition-colors ${
              isMoreActive || drawerOpen
                ? 'text-red-600 dark:text-white'
                : 'text-zinc-500 dark:text-zinc-500'
            }`}
            aria-label="More"
            aria-expanded={drawerOpen}
          >
            {(isMoreActive || drawerOpen) && (
              <span className="absolute top-0 left-0 right-0 h-0.5 bg-red-600" />
            )}
            {drawerOpen ? <X className="w-4 h-4" /> : <MoreHorizontal className="w-4 h-4" />}
            <span className="text-[10px] font-bold uppercase tracking-wider leading-none">Menu</span>
          </button>
        </div>
      </nav>

      <LoginModal
        open={loginModalOpen}
        busy={busy}
        onClose={() => setLoginModalOpen(false)}
        onLoginGoogle={() => { loginWith('google'); setLoginModalOpen(false) }}
        onLoginGithub={() => { loginWith('github'); setLoginModalOpen(false) }}
      />
    </>
  )
}
