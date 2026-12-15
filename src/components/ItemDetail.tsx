import React from 'react'
import Link from 'next/link'
import { PageHeader, PageBody } from './PageHeader'
import { Rich } from './Rich'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'
import { mediaOf } from '@/lib/data'
import { formatDate, formatDateRange, t, type Locale } from '@/lib/i18n'

/** หน้ารายละเอียดของข่าว / รายงานประจำปี / โครงการ (collection: projects-and-reports) */
export function ItemDetail({ item, locale, kind }: { item: any; locale: Locale; kind: 'news' | 'reports' }) {
  const media = mediaOf(item.mediaAttachment?.uploadedMedia)
  const pdf = mediaOf(item.pdfDocument)
  const parentLabel = kind === 'news' ? t(locale, 'news') : t(locale, 'reports')
  const when = item.publishedDate || item.createdAt
  const album = (Array.isArray(item.album) ? item.album : []).map((m: any) => mediaOf(m)).filter((m: any) => m?.url)
  const ext = /^https?:\/\//i.test(item.externalUrl || '')

  return (
    <>
      <PageHeader
        locale={locale}
        title={item.title}
        crumbs={[{ label: parentLabel, href: `/${locale}/${kind}` }, { label: item.title }]}
        lead={item.summary}
        meta={
          kind === 'news' ? (
            <span className="flex flex-wrap items-center gap-x-6 gap-y-1">
              {item.eventDate && (
                <span className="inline-flex items-center gap-2 font-semibold text-ink">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                  {t(locale, 'eventDateLabel')}: <time dateTime={item.eventDate}>{formatDateRange(item.eventDate, item.eventEndDate, locale)}</time>
                </span>
              )}
              <time dateTime={when}>{t(locale, 'published')} {formatDate(when, locale)}</time>
            </span>
          ) : (
            <span className="badge badge-accent">{item.itemType === 'annual_report' ? `${t(locale, 'annualReport')} ${item.tag}` : item.tag}</span>
          )
        }
      />
      <PageBody narrow>
        <SafeVideoEmbed
          uploadedFileUrl={media?.url}
          mimeType={media?.mimeType}
          alt={media?.alt}
          videoUrl={item.mediaAttachment?.externalVideoUrl}
          title={item.title}
          locale={locale}
        />
        <Rich data={item.content} />
        {album.length > 0 && (
          <section className="mt-10 border-t border-line pt-6" aria-labelledby="album-title">
            <h2 id="album-title" className="text-xl font-bold">{t(locale, 'albumTitle', { n: album.length })}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {album.map((m: any, i: number) => (
                <li key={m.id || m.url}>
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-line bg-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.alt || `${item.title} (${i + 1}/${album.length})`} loading="lazy" className="aspect-[4/3] h-full w-full object-cover transition-transform hover:scale-105" />
                    <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        <PdfDocumentViewer title={item.title} pdfDownloadUrl={pdf?.url} pageImageUrls={item.renderedPdfPageUrls} fileSize={pdf?.filesize} locale={locale} />
        {ext && (
          <p className="mt-6">
            <a href={item.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              {t(locale, 'externalLink')} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
            </a>
          </p>
        )}
        <p className="mt-10">
          <Link href={`/${locale}/${kind}`} className="font-semibold">← {t(locale, 'back')}: {parentLabel}</Link>
        </p>
      </PageBody>
    </>
  )
}
