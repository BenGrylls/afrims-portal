'use client'

import React from 'react'

type Props = {
  embedUrl: string
  title: string
  coverUrl?: string | null
  locale: 'th' | 'en'
}

export function NewsletterEmbedViewer({ embedUrl, title, coverUrl, locale }: Props) {
  return (
    <>
      {/* มือถือ: แสดงหน้าปกเต็มความกว้าง + ปุ่มเปิดอ่านเต็มหน้าจอ (เลี่ยงการถูก PubHTML5 บีบกล่องเล็กใน iframe) */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface p-4 text-center shadow-sm sm:hidden">
        {coverUrl && (
          <a
            href={embedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto mb-4 block w-full max-w-[300px] overflow-hidden rounded-xl border border-line/60 bg-surface-alt p-2"
          >
            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-white">
              <img src={coverUrl} alt={title} className="h-full w-full object-contain" />
            </div>
          </a>
        )}
        <a
          href={embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary min-h-[48px] w-full justify-center text-base no-underline"
        >
          {locale === 'th' ? 'เปิดอ่านเต็มหน้าจอ (E-Book) ↗' : 'Open Fullscreen E-Book ↗'}
        </a>
      </div>

      {/* PC / iPad: แสดงตัวอ่านอีบุ๊กฝังเต็มกรอบบนเว็บของเรา */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-sm sm:block">
        <iframe
          src={embedUrl}
          title={title}
          className="h-[78vh] min-h-[560px] w-full border-0"
          allow="fullscreen"
          allowFullScreen
        />
      </div>
    </>
  )
}