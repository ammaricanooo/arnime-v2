export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.ammaricano.id/api'
).replace(/\/+$/, '')

export const API = {
  otakudesu: {
    genre: `${API_BASE}/otakudesu/genre`,
    list: (type: 'ongoing' | 'complete', page: number) =>
      `${API_BASE}/otakudesu?type=${type}&page=${page}`,
    byGenre: (slug: string, page: number) =>
      `${API_BASE}/otakudesu/animebygenre?genre=${slug}&page=${page}`,
    detail: (slug: string) =>
      `${API_BASE}/otakudesu/detail/${encodeURIComponent(slug)}`,
    episode: (slug: string) =>
      `${API_BASE}/otakudesu/episode/${encodeURIComponent(slug)}`,
    batch: (slug: string) =>
      `${API_BASE}/otakudesu/batch/${encodeURIComponent(slug)}`,
    lengkap: (slug: string) =>
      `${API_BASE}/otakudesu/lengkap/${encodeURIComponent(slug)}`,
    schedule: `${API_BASE}/otakudesu/schedule`,
    search: (q: string) =>
      `${API_BASE}/otakudesu/search?query=${encodeURIComponent(q)}`,
    nonce: `${API_BASE}/otakudesu/nonce`,
    iframe: (content: string, nonce: string) =>
      `${API_BASE}/otakudesu/getiframe?content=${encodeURIComponent(content)}&nonce=${encodeURIComponent(nonce)}`,
    iframeFast: (content: string) =>
      `${API_BASE}/otakudesu/iframe?content=${encodeURIComponent(content)}`,
  },
  komiku: {
    hot: (page = 1) => `${API_BASE}/komiku/hot?page=${page}`,
    latest: (page = 1) => `${API_BASE}/komiku/latest?page=${page}`,
    type: (type: 'manga' | 'manhwa' | 'manhua', page = 1) =>
      `${API_BASE}/komiku/type?type=${encodeURIComponent(type)}&page=${page}`,
    genre: (genre: string, page = 1) =>
      `${API_BASE}/komiku/genre?genre=${encodeURIComponent(genre)}&page=${page}`,
    genres: `${API_BASE}/komiku/genres`,
    random: `${API_BASE}/komiku/random`,
    detail: (slugOrUrl: string) =>
      slugOrUrl.startsWith('http')
        ? `${API_BASE}/komiku/detail?url=${encodeURIComponent(slugOrUrl)}`
        : `${API_BASE}/komiku/detail?slug=${encodeURIComponent(slugOrUrl)}`,
    chapter: (slugOrUrl: string) =>
      slugOrUrl.startsWith('http')
        ? `${API_BASE}/komiku/detail/chapter?url=${encodeURIComponent(slugOrUrl)}`
        : `${API_BASE}/komiku/detail/chapter?slug=${encodeURIComponent(slugOrUrl)}`,
    search: (q: string, page = 1) =>
      `${API_BASE}/komiku/search?query=${encodeURIComponent(q)}&page=${page}`,
    download: (slugOrUrl: string) =>
      slugOrUrl.startsWith('http')
        ? `${API_BASE}/komiku/download?url=${encodeURIComponent(slugOrUrl)}`
        : `${API_BASE}/komiku/download?slug=${encodeURIComponent(slugOrUrl)}`,
    comicUrl: (slug: string) => `https://komiku.online/${slug}/`,
  },
  download: {
    aio: (url: string) =>
      `${API_BASE}/download/aio?url=${encodeURIComponent(url)}`,
    tiktok: (url: string) =>
      `${API_BASE}/download/tiktok?url=${encodeURIComponent(url)}`,
    youtube: (url: string) =>
      `${API_BASE}/download/youtube?url=${encodeURIComponent(url)}`,
    instagram: (url: string) =>
      `${API_BASE}/download/instagram?url=${encodeURIComponent(url)}`,
    twitter: (url: string) =>
      `${API_BASE}/download/twitter?url=${encodeURIComponent(url)}`,
    facebook: (url: string) =>
      `${API_BASE}/download/facebook?url=${encodeURIComponent(url)}`,
    spotify: (url: string) =>
      `${API_BASE}/download/spotify?url=${encodeURIComponent(url)}`,
    pinterest: (url: string) =>
      `${API_BASE}/download/pinterest?url=${encodeURIComponent(url)}`,
    threads: (url: string) =>
      `${API_BASE}/download/threads?url=${encodeURIComponent(url)}`,
    bstation: (url: string) =>
      `${API_BASE}/download/bstation?url=${encodeURIComponent(url)}`,
    douyin: (url: string) =>
      `${API_BASE}/download/douyin?url=${encodeURIComponent(url)}`,
    soundcloud: (url: string) =>
      `${API_BASE}/download/soundcloud?url=${encodeURIComponent(url)}`,
    ytmp4: (url: string) =>
      `${API_BASE}/download/ytmp4?url=${encodeURIComponent(url)}`,
  },
} as const

export const MAX_PAGES = 3

export const ROUTES: Record<string, string> = {
  home: '/',
  schedule: '/schedule',
  favorites: '/favorites',
  watchhistory: '/watchhistory',
  comic: '/comic',
  settings: '/settings',
  download: '/download',
}
