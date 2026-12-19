import { PdfFirstPageCover } from '@/components/portal/PdfFirstPageCover'
import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, formatDate, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

export const dynamic = 'force-dynamic'
const PER_PAGE = 12

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  return {
    title: locale === 'th' ? 'สื่อประชาสัมพันธ์ / จดหมายข่าว' : 'Newsletters & Publications',
  }
}

function pubhtml5CoverOf(url?: string): string | null {
  if (!url) return null
  const m = url.match(/pubhtml5\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)/i)
  return m ? `https://online.pubhtml5.com/${m[1]}/${m[2]}/files/shot.jpg` : null
}
export default async function NewsletterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ year?: string; q?: string; page?: string }>
}) {
  const locale = toLocale((await params).locale)
  const sp = await searchParams
  const payload = await getPayloadClient()
  const base = `/${locale}/newsletter`
  const title = locale === 'th' ? 'สื่อประชาสัมพันธ์ / จดหมายข่าว' : 'Newsletters & Publications'
  const lead =
    locale === 'th'
      ? 'รวมจดหมายข่าว สารประชาสัมพันธ์ และสื่อเผยแพร่ของสถาบัน (เปิดอ่านและดาวน์โหลด PDF ได้โดยตรง ไร้โฆษณา)'
      : 'Official newsletters and public relations publications — read online or download PDFs directly.'

  const baseFilter: any[] = [{ status: { equals: 'published' } }]

  const yearsRes = await payload.find({
    collection: 'newsletters' as any,
    where: { and: baseFilter },
    select: { fiscalYear: true },
    pagination: false,
    limit: 0,
    depth: 0,
  })
  const years = Array.from(new Set(yearsRes.docs.map((d: any) => String(d.fiscalYear)).filter(Boolean))).sort(
    (a, b) => Number(b) - Number(a),
  )

  const year = sp.year && years.includes(sp.year) ? sp.year : 'all'
  const q = (sp.q || '').trim().slice(0, 120)
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1)

  const and: any[] = [...baseFilter]
  if (year !== 'all') and.push({ fiscalYear: { equals: year } })
  if (q) and.push({ title: { contains: q } })

  const res = await payload.find({
    collection: 'newsletters' as any,
    where: { and },
    sort: '-publishedDate',
    page,
    limit: PER_PAGE,
    locale,
    depth: 1,
  })

  const filtered = Boolean(q || year !== 'all')

  return (
    <>
      <PageHeader locale={locale} title={title} lead={lead} crumbs={[{ label: t(locale, 'newsDocs') }, { label: title }]} />
      <PageBody>
        {/* แถบค้นหา + กรองปีงบประมาณ */}
        <form
          method="get"
          action={base}
          role="search"
          className="grid gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-6">
            <label htmlFor="nl-q" className="mb-1.5 block text-xs font-bold text-muted sm:text-sm">
              {t(locale, 'search')}
            </label>
            <div className="relative">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                id="nl-q"
                type="search"
                name="q"
                defaultValue={q}
                placeholder={locale === 'th' ? 'ค้นหาชื่อฉบับหรือหัวข้อจดหมายข่าว...' : 'Search newsletter titles...'}
                className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="nl-year" className="mb-1.5 block text-xs font-bold text-muted sm:text-sm">
              {t(locale, 'fiscalYear')}
            </label>
            <select
              id="nl-year"
              name="year"
              defaultValue={year}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            >
              <option value="all">{t(locale, 'allYears')}</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              {t(locale, 'search')}
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted" role="status">
            {t(locale, 'results', { n: res.totalDocs })}
          </p>
          {filtered && (
            <Link
              href={base}
              className="inline-flex min-h-[36px] items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-muted no-underline transition hover:border-brand hover:text-brand sm:text-sm"
            >
              {t(locale, 'clearFilters')}
            </Link>
          )}
        </div>

        {/* รายการจดหมายข่าวแบบการ์ด Responsive (PC 3 / iPad 2 / มือถือ 1 คอลัมน์) */}
        {res.docs.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-medium text-muted">{t(locale, filtered ? 'noResults' : 'noItems')}</p>
            {filtered && (
              <Link
                href={base}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-brand no-underline hover:border-brand"
              >
                {t(locale, 'clearFilters')}
              </Link>
            )}
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {res.docs.map((d: any) => {
              const pdf = mediaOf(d.pdfDocument || d.pdfFile)
              const cover = mediaOf(d.coverImage)
              const pages: string[] = Array.isArray(d.renderedPdfPageUrls) ? d.renderedPdfPageUrls : []
              const size = formatBytes(pdf?.filesize)
              const ext = /^https?:\/\//i.test(d.externalUrl || '')
              const coverUrl = cover?.url || (pages.length > 0 ? pages[0] : null) || (!pdf?.url ? pubhtml5CoverOf(d.externalUrl) : null)
              const showPdfCover = !coverUrl && Boolean(pdf?.url)
              const primaryHref = pdf?.url || (ext ? d.externalUrl : null)

              return (
                <li
                  key={d.id}
                  className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
                >
                  {(coverUrl || showPdfCover) && (
                    pdf?.url ? (<InteractivePdfTrigger pdfUrl={pdf.url} downloadUrl={pdf.url} title={d.title} locale={locale} ariaLabel={`${locale === 'th' ? 'เปิดอ่าน' : 'Read'} ${d.title}`} className="mb-4 block w-full cursor-pointer overflow-hidden rounded-xl border border-line/60 bg-surface-alt p-2 text-left transition hover:border-brand/50">
                      <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-white">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={cover?.alt || d.title}
                            className="h-full w-full object-contain transition duration-300 hover:scale-[1.02]"
                            loading="lazy"
                          />
                        ) : (
                          <PdfFirstPageCover pdfUrl={pdf!.url!} alt={d.title} />
                        )}
                      </div>
                    </InteractivePdfTrigger>) : (<Link href={`/${locale}/newsletter/${d.id}`} className="mb-4 block overflow-hidden rounded-xl border border-line/60 bg-surface-alt p-2 transition hover:border-brand/50">
                      <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-white">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={cover?.alt || d.title}
                            className="h-full w-full object-contain transition duration-300 hover:scale-[1.02]"
                            loading="lazy"
                          />
                        ) : (
                          <PdfFirstPageCover pdfUrl={pdf!.url!} alt={d.title} />
                        )}
                      </div>
                    </Link>)
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="badge badge-accent text-xs">
                      {t(locale, 'fiscalYear')} {d.fiscalYear}
                    </span>
                    {d.publishedDate && (
                      <time dateTime={d.publishedDate} className="text-xs font-medium text-muted">
                        {formatDate(d.publishedDate, locale)}
                      </time>
                    )}
                  </div>

                  <h2 className="mt-3 font-heading text-base font-bold leading-snug text-ink sm:text-lg">
                    {d.title}
                  </h2>

                  {(d.issueNumber || size) && (
                    <p className="mt-1.5 text-xs text-muted sm:text-sm">
                      {d.issueNumber}
                      {d.issueNumber && size ? ' · ' : ''}
                      {size ? `PDF (${size})` : ''}
                    </p>
                  )}
                  {d.summary && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted sm:text-sm">
                      {d.summary}
                    </p>
                  )}

                  <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row">
                    {pdf?.url ? (
                      <InteractivePdfTrigger
                        pdfUrl={pdf.url}
                        downloadUrl={pdf.url}
                        title={d.title}
                        locale={locale}
                        ariaLabel={`${locale === 'th' ? 'เปิดอ่าน' : 'Read'} ${d.title}`}
                        className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#e5a00d] px-3.5 py-2 text-sm font-bold text-[#0a2618] shadow-sm transition hover:brightness-105"
                      >
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                        <span>{locale === 'th' ? 'เปิดอ่าน' : 'Read'}</span>
                      </InteractivePdfTrigger>
                    ) : (
                      <Link
                        href={`/${locale}/newsletter/${d.id}`}
                        className="btn btn-primary min-h-[44px] flex-1 justify-center gap-1.5 px-3.5 no-underline"
                      >
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <span>{locale === 'th' ? 'เปิดอ่าน' : 'Read'}</span>
                      </Link>
                    )}
                    {pdf?.url && (
                      <a
                        href={pdf.url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline min-h-[44px] flex-1 justify-center gap-1.5 px-3.5 no-underline"
                      >
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                        </svg>
                        <span>{t(locale, 'download')}</span>
                        <span className="sr-only"> {d.title} {t(locale, 'opensNewTab')}</span>
                      </a>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <div className="mt-8">
          <Pagination
            locale={locale}
            basePath={base}
            query={{ year: year !== 'all' ? year : undefined, q: q || undefined }}
            page={res.page || 1}
            totalPages={res.totalPages || 1}
          />
        </div>
      </PageBody>
    </>
  )
}