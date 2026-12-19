import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV !== 'production'

const ALLOWED_FRAME_DOMAINS = [
  'https://www.youtube.com',
  'https://www.youtube-nocookie.com',
  'https://www.facebook.com',
  'https://www.tiktok.com',
  'https://player.vimeo.com',
  'https://www.google.com', // แผนที่ Google Maps (หน้าติดต่อเรา)
].join(' ')

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/((?!admin|api).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ''}`,
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              `img-src 'self' data: blob: https: ${process.env.NEXT_PUBLIC_MEDIA_URL || ''}`,
              `media-src 'self' blob: https: ${process.env.NEXT_PUBLIC_MEDIA_URL || ''}`,
              `frame-src  https://online.pubhtml5.com https://pubhtml5.com'self' ${ALLOWED_FRAME_DOMAINS}`,
              "connect-src 'self' ws: wss: https:",
            ].join('; '),
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      { source: '/', destination: '/th', permanent: false },
      { source: '/calendar', destination: '/th/calendar', permanent: true },
      { source: '/contact', destination: '/th/contact', permanent: true },
      { source: '/category/41/th/:slug*', destination: '/th/labs/infectious', permanent: true },
      { source: '/category/82/th/:slug*', destination: '/th/procurement?cat=contract', permanent: true },
    ]
  },
}

export default withPayload(nextConfig)