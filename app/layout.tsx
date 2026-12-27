import type { Metadata } from 'next'
import './globals.css'
import AppShell from '../components/AppShell'
import { Suspense } from 'react'
import { ThemeProvider } from '../lib/ThemeProvider'

const BASE_URL = 'https://nexnime.vercel.app'

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f5' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c0c' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'NexNime — Nonton Anime Sub Indo & Baca Komik Bahasa Indonesia',
    template: '%s | NexNime',
  },
  description:
    'NexNime adalah platform streaming anime sub indo (Otakudesu) dan baca komik bahasa Indonesia (Komiku) dengan desain editorial modern.',
  keywords: [
    'nexnime',
    'nonton anime sub indo',
    'streaming anime terbaru',
    'jadwal rilis anime',
    'anime ongoing',
    'baca komik sub indo',
    'komiku',
    'otakudesu',
  ],
  authors: [{ name: 'NexNime' }],
  creator: 'NexNime',
  publisher: 'NexNime',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'NexNime — Anime Sub Indo & Komik Bahasa Indonesia',
    description: 'Streaming anime sub indo dan baca komik terbaru hanya di NexNime.',
    url: BASE_URL,
    type: 'website',
    locale: 'id_ID',
    siteName: 'NexNime',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NexNime — Anime Sub Indo & Komik Bahasa Indonesia',
    description: 'Streaming anime sub indo dan baca komik terbaru hanya di NexNime.',
  },
  alternates: {
    canonical: BASE_URL,
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||'dark';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'NexNime',
              url: BASE_URL,
              description: 'Streaming anime sub indo dan baca komik terbaru.',
              potentialAction: {
                '@type': 'SearchAction',
                target: {
                  '@type': 'EntryPoint',
                  urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
                },
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
      </head>
      <body className="antialiased">
        <Suspense fallback={null}>
          <ThemeProvider>
            <AppShell>{children}</AppShell>
          </ThemeProvider>
        </Suspense>
      </body>
    </html>
  )
}
