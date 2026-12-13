import React from 'react'
import { mediaOf } from '@/lib/data'
import { t, type Locale } from '@/lib/i18n'
import { Rich } from './Rich'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'

const SIZE: Record<string, string> = { full: '', medium: 'mx-auto max-w-2xl', small: 'mx-auto max-w-sm' }
const COLS: Record<string, string> = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'sm:grid-cols-2 lg:grid-cols-4',
}

function Figure({ img, caption, className = '' }: { img: any; caption?: string; className?: string }) {
  const m = mediaOf(img)
  if (!m?.url) return null
  return (
    <figure className={className}>
      <a href={m.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-line bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.url} alt={m.alt || caption || ''} loading="lazy" className="h-auto w-full" />
      </a>
      {caption && <figcaption className="mt-2 text-[0.9375rem] text-muted">{caption}</figcaption>}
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
            return <Figure key={key} img={b.image} caption={b.caption} className={SIZE[b.size || 'full']} />
          case 'gallery': {
            const imgs: any[] = Array.isArray(b.images) ? b.images : []
            if (!imgs.length) return null
            return (
              <ul key={key} className={`grid items-start gap-4 ${COLS[b.columns || '2'] || COLS['2']}`}>
                {imgs.map((it, j) => (
                  <li key={it.id || j}><Figure img={it.image} caption={it.caption} /></li>
                ))}
              </ul>
            )
          }
          case 'media': {
            const m = mediaOf(b.mediaAttachment?.uploadedMedia)
            return <SafeVideoEmbed key={key} uploadedFileUrl={m?.url} mimeType={m?.mimeType} alt={m?.alt} videoUrl={b.mediaAttachment?.externalVideoUrl} title={title} locale={locale} />
          }
          case 'timeline': {
            const items: any[] = Array.isArray(b.items) ? b.items : []
            if (!items.length) return null
            return (
              <section key={key}>
                <h2 className="text-2xl font-bold">{b.heading || t(locale, 'labTimeline')}</h2>
                <ol className="mt-4 space-y-4 border-l-2 border-accent pl-6">
                  {items.map((it, j) => (
                    <li key={it.id || j} className="relative">
                      <span aria-hidden="true" className="absolute -left-[1.95rem] top-2 h-3 w-3 rounded-full bg-accent" />
                      <p className="font-heading font-bold text-brand">{it.yearTitle}</p>
                      <p className="max-w-[44rem] whitespace-pre-line">{it.detail}</p>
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
                      <tr><th scope="col">{t(locale, 'labTest')}</th><th scope="col" className="text-right">{t(locale, 'labFee')}</th></tr>
                    </thead>
                    <tbody>
                      {rows.map((r, j) => (
                        <tr key={r.id || j}><td>{r.testItem}</td><td className="whitespace-nowrap text-right font-semibold">{r.price}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {b.note && <p className="mt-2 whitespace-pre-line text-[0.9375rem] text-muted">{b.note}</p>}
              </section>
            )
          }
          case 'button': {
            if (!/^https?:\/\//i.test(b.url || '')) return null
            return (
              <p key={key}>
                <a href={b.url} target="_blank" rel="noopener noreferrer" className={`btn ${b.style === 'outline' ? 'btn-outline' : 'btn-primary'}`}>
                  {b.label} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                </a>
              </p>
            )
          }
          case 'pdf': {
            const f = mediaOf(b.file)
            return <PdfDocumentViewer key={key} title={b.title || f?.filename || 'PDF'} pdfDownloadUrl={f?.url} pageImageUrls={undefined} fileSize={f?.filesize} locale={locale} />
          }
          default:
            return null
        }
      })}
    </div>
  )
}
