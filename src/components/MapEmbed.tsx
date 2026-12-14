'use client'
import React, { useState } from 'react'
import { t, type Locale } from '@/lib/i18n'

/**
 * แผนที่ Google Maps แบบ “คลิกเพื่อโหลด” — ไม่เชื่อมต่อ Google จนกว่าผู้ชมจะเลือกเอง
 * (สอดคล้องกับการฝังวิดีโอในเว็บนี้ และเหมาะกับเว็บหน่วยงานรัฐ)
 */
export function MapEmbed({ src, link, locale }: { src: string | null; link: string; locale: Locale }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div>
      {src && loaded ? (
        <iframe
          src={src}
          title={t(locale, 'mapTitle')}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          className="h-[22rem] w-full rounded-2xl border border-line sm:h-[26rem]"
        />
      ) : (
        <div className="flex min-h-[14rem] flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-tint p-8 text-center">
          {src && <p className="max-w-md text-[0.95rem] text-muted">{t(locale, 'mapPrivacy')}</p>}
          <div className="flex flex-wrap justify-center gap-3">
            {src && (
              <button type="button" onClick={() => setLoaded(true)} className="btn btn-primary">
                {t(locale, 'loadMap')}
              </button>
            )}
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              {t(locale, 'openInMaps')} <span aria-hidden="true">↗</span>
              <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
            </a>
          </div>
        </div>
      )}
      {src && loaded && (
        <p className="mt-3">
          <a href={link} target="_blank" rel="noopener noreferrer" className="font-semibold">
            {t(locale, 'openInMaps')} <span aria-hidden="true">↗</span>
            <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
          </a>
        </p>
      )}
    </div>
  )
}
