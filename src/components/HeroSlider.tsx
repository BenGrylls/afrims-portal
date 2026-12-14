'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { t, type Locale } from '@/lib/i18n'

export interface Slide {
  src: string
  alt: string
  caption?: string
  href?: string
}

/**
 * สไลด์ภาพหน้าแรก — เข้าถึงได้ตามแนวทาง carousel:
 * มีปุ่มหยุด/เล่น ก่อนหน้า/ถัดไป จุดเลือกภาพ, หยุดเองเมื่อเมาส์อยู่เหนือหรือโฟกัสอยู่ในสไลด์,
 * ไม่เลื่อนอัตโนมัติถ้าผู้ใช้ตั้งค่าลดการเคลื่อนไหว, ปัดซ้าย–ขวาบนมือถือได้, กด ← → ได้
 */
export function HeroSlider({ slides, intervalSec, locale }: { slides: Slide[]; intervalSec: number; locale: Locale }) {
  const total = slides.length
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [hold, setHold] = useState(false) // เมาส์/โฟกัสอยู่ในสไลด์ → หยุดชั่วคราว
  const [reduced, setReduced] = useState(false)
  const startX = useRef<number | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    setPlaying(intervalSec > 0 && total > 1 && !mq.matches)
    const on = (e: MediaQueryListEvent) => {
      setReduced(e.matches)
      if (e.matches) setPlaying(false)
    }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [intervalSec, total])

  const go = useCallback((n: number) => setIndex(((n % total) + total) % total), [total])

  useEffect(() => {
    if (!playing || hold || total < 2 || intervalSec <= 0) return
    const id = setInterval(() => setIndex((i) => (i + 1) % total), intervalSec * 1000)
    return () => clearInterval(id)
  }, [playing, hold, total, intervalSec])

  if (total === 0) return null
  const single = total === 1

  const btn =
    'inline-flex h-11 min-w-11 items-center justify-center rounded-xl border-2 border-white/60 px-3 font-heading text-sm font-medium text-dark-fg hover:bg-white/10'

  return (
    <div
      className="on-dark mx-auto w-full"
      // จำกัดความสูงสไลด์ไม่เกิน ~62% ของความสูงจอ (คงอัตราส่วน 16:9) เพื่อให้เห็นหัวข้อและปุ่มด้านล่างในหน้าจอแรกบนโน้ตบุ๊ก
      style={{ maxWidth: 'min(100%, calc(62vh * 16 / 9))' }}
      role="region"
      aria-roledescription="carousel"
      aria-label={t(locale, 'slideshow')}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false)
      }}
      onKeyDown={(e) => {
        if (single) return
        if (e.key === 'ArrowLeft') go(index - 1)
        if (e.key === 'ArrowRight') go(index + 1)
      }}
    >
      <div
        className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/25 bg-black/40"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={(e) => {
          startX.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (startX.current === null || single) return
          const dx = e.clientX - startX.current
          startX.current = null
          if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1))
        }}
      >
        {slides.map((s, i) => {
          const active = i === index
          const external = s.href && /^https?:\/\//i.test(s.href)
          const inner = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.src}
                alt={s.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                {...(i === 0 ? { fetchPriority: 'high' as const } : {})}
                className="h-full w-full object-contain"
                draggable={false}
              />
              {s.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-5 pb-4 pt-12 font-heading text-lg font-medium text-white sm:text-xl">
                  {s.caption}
                </span>
              )}
            </>
          )
          return (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={t(locale, 'slideOf', { n: i + 1, total })}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              {s.href ? (
                <a
                  href={s.href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="relative block h-full w-full"
                  tabIndex={active ? 0 : -1}
                  aria-label={s.caption || s.alt || undefined}
                >
                  {inner}
                  {external && <span className="sr-only"> {t(locale, 'opensNewTab')}</span>}
                </a>
              ) : (
                <div className="relative h-full w-full">{inner}</div>
              )}
            </div>
          )
        })}
      </div>

      {!single && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={btn}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? t(locale, 'pauseSlides') : t(locale, 'playSlides')}
            >
              <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
            </button>
            <span className="text-sm text-dark-muted" aria-hidden="true">
              {index + 1} / {total}
            </span>
          </div>

          <div role="group" aria-label={t(locale, 'slideshow')} className="flex items-center">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={t(locale, 'goToSlide', { n: i + 1 })}
                aria-current={i === index ? 'true' : undefined}
                className="flex h-8 w-8 items-center justify-center"
              >
                <span className={`block h-3 rounded-full transition-all ${i === index ? 'w-7 bg-accent' : 'w-3 bg-white/50'}`} />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button type="button" className={btn} onClick={() => go(index - 1)} aria-label={t(locale, 'prevSlide')}>
              <span aria-hidden="true">‹</span>
            </button>
            <button type="button" className={btn} onClick={() => go(index + 1)} aria-label={t(locale, 'nextSlide')}>
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
      )}

      {/* ประกาศภาพปัจจุบันให้ screen reader เมื่อไม่ได้เลื่อนอัตโนมัติ */}
      <div className="sr-only" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        {t(locale, 'slideOf', { n: index + 1, total })}
        {slides[index]?.alt ? `: ${slides[index].alt}` : ''}
      </div>
    </div>
  )
}
