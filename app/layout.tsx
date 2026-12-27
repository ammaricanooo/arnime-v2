import type { Metadata } from 'next'
import './globals.css'
import AppShell from '../components/AppShell'
import { Suspense } from 'react'
import { ThemeProvider } from '../lib/ThemeProvider'
import { SITE_NAME, SITE_URL } from '../lib/seo'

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
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'NexNime — Nonton Anime Sub Indo & Baca Komik Bahasa Indonesia',
    template: '%s | NexNime',
  },
  description:
    'NexNime adalah platform streaming anime sub indo (Otakudesu) dan baca komik bahasa Indonesia (Komiku) gratis, cepat, dan lengkap.',
  applicationName: SITE_NAME,
  keywords: [
    'nexnime',
    'nonton anime sub indo',
    'streaming anime terbaru',
    'anime ongoing sub indo',
    'jadwal rilis anime',
    'baca komik sub indo',
    'baca manga manhwa manhua',
    'komiku',
    'otakudesu',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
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
    title: 'NexNime — Nonton Anime Sub Indo & Baca Komik Bahasa Indonesia',
    description: 'Streaming anime sub indo dan baca manga, manhwa, serta manhua terbaru hanya di NexNime.',
    url: SITE_URL,
    type: 'website',
    locale: 'id_ID',
    siteName: SITE_NAME,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NexNime — Nonton Anime Sub Indo & Baca Komik Bahasa Indonesia',
    description: 'Streaming anime sub indo dan baca manga, manhwa, serta manhua terbaru hanya di NexNime.',
  },
  alternates: {
    canonical: './',
  },
}

const SITE_GRAPH_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: 'Streaming anime sub indo (Otakudesu) dan baca komik bahasa Indonesia (Komiku).',
      inLanguage: 'id-ID',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_GRAPH_JSON_LD) }}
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
