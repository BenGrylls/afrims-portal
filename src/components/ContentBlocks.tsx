import React from 'react'
import { mediaOf } from '@/lib/data'
import { t, type Locale } from '@/lib/i18n'
import { Rich } from './Rich'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'

const SIZE: Record<string, string> = {
  full: '',
  medium: 'mx-auto max-w-2xl',
  small: 'mx-auto max-w-sm',
}

const COLS: Record<string, string> = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'sm:grid-cols-2 lg:grid-cols-4',
}

function Figure({
  img,
  caption,
  className = '',
  gallery = false,
  full = false,
  locale = 'th',
}: {
  img: any
  caption?: string
  className?: string
  gallery?: boolean
  full?: boolean
  locale?: Locale
}) {
  const m = mediaOf(img)
  if (!m?.url) return null

  if (gallery) {
    return (
      <figure className={`flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm ${className}`}>
        <a href={m.url} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden bg-tint">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={m.url}
            alt={m.alt || caption || ''}
            loading="lazy"
            className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </a>
        {caption && <figcaption className="px-3.5 py-2.5 text-sm leading-relaxed text-muted">{caption}</figcaption>}
      </figure>
    )
  }

  return (
    <figure className={className}>
      <a
        href={m.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-sm transition hover:border-brand/30 sm:p-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={m.url}
          alt={m.alt || caption || ''}
          loading="lazy"
          className={full ? "h-auto w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.01]" : "max-h-[22rem] w-auto max-w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.01] sm:max-h-[26rem]"}
        />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-dark/85 px-3 py-1.5 text-xs font-semibold text-dark-fg backdrop-blur-sm transition group-hover:bg-dark">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
          <span>{locale === 'th' ? 'ขยายรูป' : 'Expand'}</span>
        </span>
      </a>
      {caption && <figcaption className="mt-2.5 text-center text-sm text-muted">{caption}</figcaption>}
    </figure>
  )
}

/** แสดงบล็อกเนื้อหาจาก CMS ตามลำดับที่เจ้าหน้าที่จัดไว้ (ข้อความ รูปเดี่ยว แกลเลอรี วิดีโอ เส้นเวลา PDF) */
export function ContentBlocks({ blocks, locale, title = '' }: { blocks: any[]; locale: Locale; title?: string }) {
  return (
    <div className="space-y-8">
      {blocks.map((b, i) => {
        const key = b.id || i
        switch (b.blockType) {
          case 'text':
            return <Rich key={key} data={b.content} />
          case 'image':
            return <Figure key={key} img={b.image} caption={b.caption} className={SIZE[b.size || 'full']} full={(b.size || 'full') === 'full'} locale={locale} />
          case 'gallery': {
            const imgs: any[] = Array.isArray(b.images) ? b.images : []
            if (!imgs.length) return null
            return (
              <ul key={key} className={`grid gap-4 ${COLS[b.columns || '2'] || COLS['2']}`}>
                {imgs.map((it, j) => (
                  <li key={it.id || j}>
                    <Figure img={it.image} caption={it.caption} gallery />
                  </li>
                ))}
              </ul>
            )
          }
          case 'media': {
            const m = mediaOf(b.mediaAttachment?.uploadedMedia)
            return (
              <SafeVideoEmbed
                key={key}
                uploadedFileUrl={m?.url}
                mimeType={m?.mimeType}
                alt={m?.alt}
                videoUrl={b.mediaAttachment?.externalVideoUrl}
                title={title}
                locale={locale}
              />
            )
          }
          case 'timeline': {
            const items: any[] = Array.isArray(b.items) ? b.items : []
            if (!items.length) return null
            return (
              <section key={key}>
                <h2 className="font-heading text-xl font-bold text-ink sm:text-2xl">{b.heading || t(locale, 'labTimeline')}</h2>
                <ol className="mt-5 space-y-4 border-l-2 border-accent/70 pl-5 sm:pl-7">
                  {items.map((it, j) => (
                    <li key={it.id || j} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[1.68rem] top-5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-accent shadow-sm sm:-left-[2.18rem]"
                      />
                      <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-brand/30 sm:p-5">
                        {it.yearTitle && (
                          <span className="inline-block rounded-full bg-brand/10 px-3 py-1 font-heading text-sm font-bold text-brand">
                            {it.yearTitle}
                          </span>
                        )}
                        <p className="mt-2.5 max-w-[44rem] whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">{it.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )
          }
          case 'fees': {
            const rows: any[] = Array.isArray(b.rows) ? b.rows : []
            if (!rows.length) return null
            return (
              <section key={key}>
                <div className="table-wrap">
                  <table className="data-table">
                    <caption className="px-4 py-3 text-left font-heading text-lg font-bold">{b.heading || t(locale, 'labFee')}</caption>
                    <thead>
                      <tr>
                        <th scope="col">{t(locale, 'labTest')}</th>
                        <th scope="col" className="text-right">{t(locale, 'labFee')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, j) => (
                        <tr key={r.id || j}>
                          <td>{r.testItem}</td>
                          <td className="whitespace-nowrap text-right font-semibold">{r.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {b.note && <p className="mt-2 whitespace-pre-line text-sm text-muted sm:text-[0.9375rem]">{b.note}</p>}
              </section>
            )
          }
          case 'button': {
            if (!/^https?:\/\//i.test(b.url || '')) return null
            return (
              <p key={key}>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn min-h-[44px] w-full justify-center sm:w-auto ${b.style === 'outline' ? 'btn-outline' : 'btn-primary'}`}
                >
                  {b.label} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                </a>
              </p>
            )
          }
          case 'pdf': {
            const f = mediaOf(b.file)
            return (
              <PdfDocumentViewer
                key={key}
                title={b.title || f?.filename || 'PDF'}
                pdfDownloadUrl={f?.url}
                pageImageUrls={undefined}
                fileSize={f?.filesize}
                locale={locale}
              />
            )
          }
          default:
            return null
        }
      })}
    </div>
  )
}