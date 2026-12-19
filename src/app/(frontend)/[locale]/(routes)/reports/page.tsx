import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { PdfFirstPageCover } from '@/components/portal/PdfFirstPageCover'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'annualReport') }
}

export default async function ReportsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const payload = await getPayloadClient()

  const reports = await payload.find({
    collection: 'projects-and-reports',
    where: { itemType: { equals: 'annual_report' } },
    sort: '-tag',
    limit: 50,
    locale,
    fallbackLocale: locale === 'th' ? 'en' : 'th',
    depth: 1,
  })

  const pageTitle = t(locale, 'annualReport')
  const readLabel = locale === 'th' ? 'เปิดอ่าน' : 'Read'

  return (
    <>
      <PageHeader locale={locale} title={pageTitle} crumbs={[{ label: pageTitle }]} />
      <PageBody>
        <section id="annual-reports" aria-labelledby="annual-reports-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="annual-reports-heading" className="section-title">
              {pageTitle}
            </h2>
            <span className="inline-flex items-center rounded-full bg-tint px-3 py-1 text-xs font-semibold text-muted">
              {reports.docs.length} {locale === 'th' ? 'เล่ม' : 'books'}
            </span>
          </div>

          {reports.docs.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="font-medium text-muted">{t(locale, 'noItems')}</p>
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {reports.docs.map((r: any) => {
                const cover = mediaOf(r.coverImage) || mediaOf(r.mediaAttachment?.uploadedMedia)
                const pdf = mediaOf(r.pdfDocument)
                const webPdf = mediaOf(r.webPdfDocument)
                const viewPdfUrl = r.autoWebPdfUrl || webPdf?.url || pdf?.url
                const coverImgUrl = r.autoCoverUrl || (cover?.mimeType?.startsWith('image/') && cover.url ? cover.url : null)
                const downloadPdfUrl = pdf?.url || webPdf?.url
                const size = formatBytes(pdf?.filesize || webPdf?.filesize)

                const coverInner = (
                  <>
                    {coverImgUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={coverImgUrl}
                        alt={r.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : viewPdfUrl ? (
                      <PdfFirstPageCover pdfUrl={viewPdfUrl} alt={r.title} />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-muted">
                        <svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="opacity-50">
                          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                        </svg>
                        <span className="mt-2 text-xs font-semibold">{r.tag || 'PDF'}</span>
                      </div>
                    )}
                    {r.tag && (
                      <span className="badge badge-accent absolute left-2.5 top-2.5 shadow-sm">
                        {r.tag}
                      </span>
                    )}
                  </>
                )

                return (
                  <li
                    key={r.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
                  >
                    {viewPdfUrl ? (
                      <InteractivePdfTrigger
                        pdfUrl={viewPdfUrl}
                        downloadUrl={downloadPdfUrl}
                        title={r.title}
                        locale={locale}
                        ariaLabel={`${readLabel} ${r.title}`}
                        className="relative block aspect-[3/4] w-full cursor-pointer overflow-hidden bg-tint text-left"
                      >
                        {coverInner}
                      </InteractivePdfTrigger>
                    ) : (
                      <Link
                        href={`/${locale}/reports/${r.id}`}
                        className="relative block aspect-[3/4] overflow-hidden bg-tint"
                      >
                        {coverInner}
                      </Link>
                    )}

                    <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                      <Link
                        href={`/${locale}/reports/${r.id}`}
                        className="line-clamp-2 font-heading text-sm font-bold leading-snug text-ink no-underline transition-colors group-hover:text-brand sm:text-base"
                      >
                        {r.title}
                      </Link>
                      {size && <p className="mt-1 text-xs text-muted">PDF · {size}</p>}

                      <div className="mt-auto flex flex-col gap-2 pt-3.5 sm:flex-row">
                        {viewPdfUrl ? (
                          <InteractivePdfTrigger
                            pdfUrl={viewPdfUrl}
                            downloadUrl={downloadPdfUrl}
                            title={r.title}
                            locale={locale}
                            ariaLabel={`${readLabel} ${r.title}`}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-3 text-xs font-bold text-slate-950 shadow-sm transition hover:brightness-105 sm:text-sm"
                          >
                            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                            </svg>
                            <span>{readLabel}</span>
                          </InteractivePdfTrigger>
                        ) : (
                          <Link
                            href={`/${locale}/reports/${r.id}`}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-3 text-xs font-bold text-slate-950 no-underline shadow-sm transition hover:brightness-105 sm:text-sm"
                          >
                            <span>{readLabel}</span>
                          </Link>
                        )}

                        {downloadPdfUrl && (
                          <a
                            href={downloadPdfUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`${t(locale, 'download')} PDF`}
                            aria-label={`${t(locale, 'download')} PDF ${r.title}`}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-brand px-3 text-xs font-semibold text-white no-underline shadow-sm transition hover:brightness-110 sm:text-sm"
                          >
                            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                            </svg>
                            <span>{t(locale, 'download')}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </PageBody>
    </>
  )
}