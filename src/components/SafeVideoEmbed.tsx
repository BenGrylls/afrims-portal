'use client'
import React, { useState } from 'react'
import { parseSafeVideoEmbed } from '@/lib/videoAllowlist'

interface Props {
  videoUrl?: string | null
  uploadedFileUrl?: string | null
  mimeType?: string | null
  title?: string
}

export function SafeVideoEmbed({ videoUrl, uploadedFileUrl, mimeType, title = 'สื่อวิดีโอสถาบัน' }: Props) {
  const [consentLoaded, setConsentLoaded] = useState(false)

  // 1. กรณีเป็นไฟล์ที่อัปโหลดจากเครื่อง (.mp4 / .wav / รูปภาพ)
  if (uploadedFileUrl) {
    if (mimeType?.startsWith('video/')) {
      return (
        <div className="my-4 overflow-hidden rounded-lg border border-emerald-900/20 bg-black">
          <video controls preload="metadata" src={uploadedFileUrl} className="max-h-[420px] w-full" />
        </div>
      )
    }
    if (mimeType?.startsWith('audio/')) {
      return (
        <div className="my-4 rounded-lg border border-emerald-900/20 bg-afrims-surface p-3">
          <audio controls src={uploadedFileUrl} className="w-full" />
        </div>
      )
    }
    return (
      <div className="my-4 overflow-hidden rounded-lg border border-emerald-900/20">
        <img src={uploadedFileUrl} alt={title} className="max-h-[420px] w-full object-cover" loading="lazy" />
      </div>
    )
  }

  // 2. กรณีฝังคลิปภายนอก (YouTube / Facebook / TikTok / Vimeo) แบบ Click-to-Load ป้องกันคุกกี้ PDPA
  const safe = parseSafeVideoEmbed(videoUrl)
  if (!safe) return null

  if (!consentLoaded) {
    return (
      <div className="my-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-afrims-gold/40 bg-afrims-dark p-8 text-center text-white">
        <p className="text-sm font-medium text-emerald-100">
          เนื้อหาวิดีโอจาก {safe.provider.toUpperCase()} — คลิกเพื่อโหลดและเล่นวิดีโอ (คุ้มครองความเป็นส่วนตัวตาม PDPA)
        </p>
        <button
          type="button"
          onClick={() => setConsentLoaded(true)}
          className="rounded-lg bg-afrims-gold px-5 py-2.5 text-sm font-bold text-afrims-dark hover:bg-afrims-goldBright"
        >
          ▶ คลิกเพื่อเล่นคลิปวิดีโอ
        </button>
      </div>
    )
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-emerald-900/20 bg-black">
      <div className={safe.provider === 'tiktok' ? 'mx-auto max-w-[340px]' : 'aspect-video w-full'}>
        <iframe
          src={safe.embedUrl}
          title={title}
          className={safe.provider === 'tiktok' ? 'h-[580px] w-full border-0' : 'h-full w-full border-0'}
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  )
}
