// ─── Anime ───────────────────────────────────────────────────────────────────

export interface AnimeItem {
  title: string
  slug: string
  poster: string
  current_episode?: string
  release_day?: string
  total_episode?: string
  rating?: string
  episode_count?: string
  season?: string
  studio?: string
  newest_release_date?: string
  lastEpisodeName?: string
  lastEpisodeSlug?: string
}

export interface EpisodeItem {
  episode: string
  slug: string
}

export interface GenreItem {
  name: string
  slug?: string
  otakudesu_url?: string
}

export interface AnimeDetail {
  poster?: string
  title?: string
  japanese?: string
  score?: string
  tipe?: string
  status?: string
  total_episode?: string
  duration?: string
  release_date?: string
  studio?: string | string[]
  producer?: string[]
  genre?: string | GenreItem[]
  synopsis?: string
  episodes?: EpisodeItem[]
  batch?: EpisodeItem[]
  lengkap?: EpisodeItem[]
}

export function formatAnimeStudio(studio: string | string[] | undefined): string {
  if (!studio) return '—'
  if (Array.isArray(studio)) {
    const joined = studio.map((s) => s.trim()).filter(Boolean).join(', ')
    return joined || '—'
  }
  return studio.trim() || '—'
}

export function parseAnimeGenres(genre: unknown): Array<{ name: string; slug?: string }> {
  if (!genre) return []
  if (Array.isArray(genre)) {
    return genre.map((g) => {
      if (typeof g === 'string') return { name: g.trim(), slug: g.trim().toLowerCase() }
      if (typeof g === 'object' && g !== null && 'name' in g) {
        const item = g as { name?: string; slug?: string }
        return {
          name: item.name ?? '',
          slug: item.slug ?? item.name?.toLowerCase() ?? '',
        }
      }
      return { name: String(g), slug: String(g).toLowerCase() }
    })
  }
  if (typeof genre === 'string') {
    return genre
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean)
      .map((name) => ({ name, slug: name.toLowerCase() }))
  }
  return []
}

export interface EpisodeDetail {
  title?: string
  has_next_episode?: boolean
  next_episode?: { slug: string }
  has_previous_episode?: boolean
  previous_episode?: { slug: string }
  stream_url?: string
  direct_url?: string | null
  stream_provider?: string
  original_stream_url?: string
  mirror?: Record<string, Array<{ nama: string; content: string }>>
  download?: Record<string, Array<{ provider: string; link: string }>>
}

// ─── Comic ───────────────────────────────────────────────────────────────────

export interface Comic {
  title: string
  link: string
  slug?: string
  thumb?: string
  image?: string
  thumbnail?: string
  genre?: string
  latest_chapter?: string
  info?: string
  chapter?: string
  is_colored?: boolean
  type?: string
  update?: string
  readers?: string
  time?: string
  extra?: string
  description?: string
  firstChapter?: string
  firstChapterLink?: string
  latestChapter?: string
  latestChapterLink?: string
}

export interface ComicChapter {
  title: string
  url: string
  date: string
  views: number
  slug?: string
}

export interface ComicDetail {
  title: string
  alt_title?: string
  thumbnail: string
  description: string
  author: string
  status: string
  type: string
  genres: string[]
  chapters: ComicChapter[]
  link: string
}

export interface ChapterData {
  images: string[]
  prev: string | null
  next: string | null
  title?: string
  slug?: string
  url?: string
  manga_url?: string
  total_images?: number
}

// ─── Schedule ────────────────────────────────────────────────────────────────

export interface ScheduleAnime {
  judul: string
  slug: string
}

export interface ScheduleDay {
  hari: string
  anime: ScheduleAnime[]
}

// ─── Firestore ───────────────────────────────────────────────────────────────

export interface BookmarkData {
  userId: string
  slug: string
  title: string
  poster: string
  type?: string
  createdAt: string
  id: string
}

export interface HistoryData {
  userId: string
  slug: string
  title?: string
  poster?: string
  lastEpisodeName?: string
  lastEpisodeSlug?: string
  type?: string
  lastWatched: string
  id: string
}

export interface BatchDownloadItem {
  provider: string
  link: string
}

export interface BatchResolution {
  resolution: string
  downloads: BatchDownloadItem[]
}

export interface BatchDetail {
  title: string
  batch: BatchResolution[]
}

export interface LengkapItem {
  title: string
  resolution: string
  downloads: BatchDownloadItem[]
}

export interface LengkapDetail {
  title: string
  lengkap: LengkapItem[]
}

// ─── YouTube Music ───────────────────────────────────────────────────────────

export interface YTArtist {
  name: string
  id?: string
}

export interface YTSongItem {
  type: string
  title: string
  videoId?: string
  browseId?: string | null
  artists?: YTArtist[]
  album?: string | null
  duration?: string | null
  plays?: string | null
  thumbnail?: string
  thumbnails?: Array<{ url: string; width: number; height: number }>
}

export interface YTMusicSearch {
  topResult?: {
    title: string
    type: string
    subtitle?: string
    videoId?: string
    thumbnail?: string
  }
  songs?: YTSongItem[]
  videos?: YTSongItem[]
  albums?: YTSongItem[]
  playlists?: YTSongItem[]
}

export interface YTTrackDetail {
  title: string
  videoId: string
  author?: string
  duration?: string
  thumbnail?: string
  description?: string
  audioUrl?: string
}
