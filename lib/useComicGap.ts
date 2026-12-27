'use client'

import { useSyncExternalStore } from 'react'

const COMIC_GAP_EVENT = 'nexnime-comic-gap-change'

function readComicGap(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('comicGap') === 'true'
}

function subscribeComicGap(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(COMIC_GAP_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(COMIC_GAP_EVENT, callback)
  }
}

export function useComicGap() {
  const comicGap = useSyncExternalStore(subscribeComicGap, readComicGap, () => false)

  const updateComicGap = (enabled: boolean) => {
    localStorage.setItem('comicGap', enabled.toString())
    window.dispatchEvent(new Event(COMIC_GAP_EVENT))
  }

  return { comicGap, updateComicGap }
}
