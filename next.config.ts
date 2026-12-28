import type { NextConfig } from 'next'

const FIREBASE_AUTH_HOST = 'https://arnime-8baa5.firebaseapp.com'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: '/__/auth/:path*',
        destination: `${FIREBASE_AUTH_HOST}/__/auth/:path*`,
      },
      {
        source: '/__/firebase/init.json',
        destination: `${FIREBASE_AUTH_HOST}/__/firebase/init.json`,
      },
    ]
  },
}

export default nextConfig
