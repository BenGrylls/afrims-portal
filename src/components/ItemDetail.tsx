import React from 'react'
import Link from 'next/link'
import { PageHeader, PageBody } from './PageHeader'
import { Rich } from './Rich'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'
import { ShareLinkButton } from './ShareLinkButton'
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
  const lead = item.summary && item.summary.trim() !== (item.title || '').trim() ? item.summary : undefined
  const heroCover = kind === 'news' && !media?.url && !item.mediaAttachment?.externalVideoUrl && album.length > 0 ? album[0] : null

  return (
    <>
      <PageHeader
        locale={locale}
        title={item.title}
        crumbs={[{ label: parentLabel, href: `/${locale}/${kind}` }, { label: item.title }]}
        lead={lead}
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
        {heroCover && (
          <figure className="mb-8 overflow-hidden rounded-2xl border border-line bg-tint shadow-sm">
            <a href={heroCover.url} target="_blank" rel="noopener noreferrer" className="group relative block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroCover.url}
                alt={heroCover.alt || item.title}
                className="max-h-[30rem] w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-dark/85 px-3 py-1.5 text-xs font-semibold text-dark-fg backdrop-blur-sm transition group-hover:bg-dark">
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
                <span>{locale === 'th' ? 'ขยายรูป' : 'Expand'}</span>
              </span>
            </a>
          </figure>
        )}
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
        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/${locale}/${kind}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink no-underline transition hover:border-brand hover:text-brand sm:w-auto"
          >
            <span aria-hidden="true">←</span>
            <span>{t(locale, 'back')}: {parentLabel}</span>
          </Link>
          <ShareLinkButton locale={locale} title={item.title} />
        </div>
      </PageBody>
    </>
  )
}
