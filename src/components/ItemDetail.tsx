import React from 'react'
import Link from 'next/link'
import { PageHeader, PageBody } from './PageHeader'
import { Rich } from './Rich'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'
import { mediaOf } from '@/lib/data'
import { formatDate, t, type Locale } from '@/lib/i18n'

/** หน้ารายละเอียดของข่าว / รายงานประจำปี / โครงการ (collection: projects-and-reports) */
export function ItemDetail({ item, locale, kind }: { item: any; locale: Locale; kind: 'news' | 'reports' }) {
  const media = mediaOf(item.mediaAttachment?.uploadedMedia)
  const pdf = mediaOf(item.pdfDocument)
  const parentLabel = kind === 'news' ? t(locale, 'news') : t(locale, 'reports')
  const when = item.publishedDate || item.createdAt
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
            <time dateTime={when}>{t(locale, 'published')} {formatDate(when, locale)}</time>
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
