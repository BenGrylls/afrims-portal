import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

// อนุญาตเฉพาะโดเมนวิดีโอที่ผ่านการตรวจสอบเท่านั้น (ป้องกัน XSS / Malicious Iframe)
const ALLOWED_FRAME_DOMAINS = [
  'https://www.youtube.com',
  'https://www.youtube-nocookie.com',
  'https://www.facebook.com',
  'https://www.tiktok.com',
  'https://player.vimeo.com',
].join(' ')

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              `img-src 'self' data: blob: ${process.env.NEXT_PUBLIC_MEDIA_URL || ''}`,
              `media-src 'self' blob: ${process.env.NEXT_PUBLIC_MEDIA_URL || ''}`,
              `frame-src 'self' ${ALLOWED_FRAME_DOMAINS}`,
            ].join('; '),
          },
        ],
      },
    ]
  },
  // รักษา SEO เดิมจากโครงสร้าง URL เว็บเก่า afrims.go.th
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
