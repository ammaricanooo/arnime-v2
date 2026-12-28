'use client'

import { usePathname, useRouter } from 'next/navigation'
import Header from './Header'
import BottomNav from './BottomNav'
import Footer from './Footer'
import SaweriaModal from './SaweriaModal'
import { ROUTES } from '@/lib/constants'

function getActiveTab(pathname: string): string {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/schedule')) return 'schedule'
  if (pathname.startsWith('/favorites')) return 'favorites'
  if (pathname.startsWith('/watchhistory')) return 'watchhistory'
  if (pathname.startsWith('/comic')) return 'comic'
  if (pathname.startsWith('/settings')) return 'settings'
  if (pathname.startsWith('/download')) return 'download'
  return 'home'
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/'
  const router = useRouter()
  const activeTab = getActiveTab(pathname)
  const isComicReader = pathname.startsWith('/comic/') && pathname.includes('/chapter/')

  const handleTabChange = (tab: string) => {
    router.push(ROUTES[tab] ?? '/')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f5] dark:bg-[#0c0c0c] text-zinc-900 dark:text-zinc-50">
      <Header activeTab={activeTab} onTabChange={handleTabChange} hideOnScroll={isComicReader} />

      <main className="flex-1 w-full overflow-x-clip">
        <div
          className={`relative max-w-[1400px] mx-auto w-full px-4 md:px-10 ${
            isComicReader ? 'py-3 pb-10 md:py-6 md:pb-12' : 'py-6 pb-12 md:py-8 md:pb-16'
          }`}
        >
          {children}
        </div>
      </main>

      {!isComicReader && <Footer />}
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      <SaweriaModal />
    </div>
  )
}
