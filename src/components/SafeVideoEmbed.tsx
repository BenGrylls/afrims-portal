'use client'
import React, { useState } from 'react'
import { parseSafeVideoEmbed } from '@/lib/videoAllowlist'
import { t, type Locale } from '@/lib/i18n'

interface Props {
  videoUrl?: string | null
  uploadedFileUrl?: string | null
  mimeType?: string | null
  title?: string
  alt?: string | null
  locale?: Locale
  /** 'contain' แสดงรูปทั้งภาพ (อินโฟกราฟิก/ผังองค์กร) — 'cover' ครอบภาพ */
  fit?: 'contain' | 'cover'
}

export function SafeVideoEmbed({ videoUrl, uploadedFileUrl, mimeType, title = '', alt, locale = 'th', fit = 'contain' }: Props) {
  const [loaded, setLoaded] = useState(false)

  if (uploadedFileUrl) {
    if (mimeType?.startsWith('video/')) {
      return (
        <div className="my-4 overflow-hidden rounded-2xl border border-line bg-black">
          <video controls preload="metadata" src={uploadedFileUrl} className="max-h-[480px] w-full" aria-label={title || undefined} />
        </div>
      )
    }
    if (mimeType?.startsWith('audio/')) {
      return (
        <div className="my-4 rounded-2xl border border-line bg-tint p-3">
          <audio controls src={uploadedFileUrl} className="w-full" aria-label={title || undefined} />
        </div>
      )
    }
    return (
      <figure className="my-4 overflow-hidden rounded-2xl border border-line bg-surface">
        <a href={uploadedFileUrl} target="_blank" rel="noopener noreferrer" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={uploadedFileUrl}
            alt={alt || title}
            loading="lazy"
            className={fit === 'cover' ? 'max-h-[460px] w-full object-cover' : 'mx-auto h-auto max-h-[80vh] w-auto max-w-full object-contain'}
          />
          <span className="sr-only">{t(locale, 'opensNewTab')}</span>
        </a>
      </figure>
    )
  }

  const safe = parseSafeVideoEmbed(videoUrl)
  if (!safe) return null

  if (!loaded) {
    return (
      <div className="on-dark my-4 flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-dark p-8 text-center text-dark-fg">
        <p className="max-w-md text-[0.95rem] text-dark-muted">
          {t(locale, 'videoFrom')} {safe.provider.toUpperCase()} — {t(locale, 'videoPrivacy')}
        </p>
        <button type="button" onClick={() => setLoaded(true)} className="btn btn-accent">
          <span aria-hidden="true">▶</span> {t(locale, 'playVideo')}
        </button>
      </div>
    )
  }

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-line bg-black">
      <div className={safe.provider === 'tiktok' ? 'mx-auto max-w-[340px]' : 'aspect-video w-full'}>
        <iframe
          src={safe.embedUrl}
          title={title || safe.provider}
          className={safe.provider === 'tiktok' ? 'h-[580px] w-full border-0' : 'h-full w-full border-0'}
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  )
}
