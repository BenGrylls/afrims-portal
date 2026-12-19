import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { dateParts, formatBytes, formatDate, t, toLocale } from '@/lib/i18n'
import { PROC_CATS } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

export const dynamic = 'force-dynamic'

const PER_PAGE = 20

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'procurement') }
}

export default async function ProcurementPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ cat?: string; year?: string; q?: string; page?: string }>
}) {
  const locale = toLocale((await params).locale)
  const sp = await searchParams
  const payload = await getPayloadClient()
  const base = `/${locale}/procurement`
  const published: any = { status: { equals: 'published' } }

  const yearsRes = await payload.find({
    collection: 'procurements',
    where: published,
    select: { fiscalYear: true },
    pagination: false,
    limit: 0,
    depth: 0,
  })
  const years = Array.from(new Set(yearsRes.docs.map((d: any) => String(d.fiscalYear)).filter(Boolean))).sort((a, b) => Number(b) - Number(a))

  const cat = sp.cat && (PROC_CATS as readonly string[]).includes(sp.cat) ? sp.cat : ''
  const year = sp.year && years.includes(sp.year) ? sp.year : 'all'
  const q = (sp.q || '').trim().slice(0, 120)
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1)

  const and: any[] = [published]; if (cat) and.push({ category: { equals: cat } })
  if (year !== 'all') and.push({ fiscalYear: { equals: year } })
  if (q) and.push({ title: { like: q } })

  const res = await payload.find({
    collection: 'procurements',
    where: { and },
    sort: '-publishedDate',
    page,
    limit: PER_PAGE,
    locale,
    depth: 1,
  })

  const pill = (value: string) => {
    const s = new URLSearchParams()
    if (value) s.set('cat', value)
    if (year !== 'all') s.set('year', year)
    if (q) s.set('q', q)
    const qs = s.toString()
    return qs ? `${base}?${qs}` : base
  }
  const defaultYear = 'all'
  const filtered = Boolean(q || year !== defaultYear)
  const tab = 'btn btn-sm btn-outline shrink-0 whitespace-nowrap aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg'

  return (
    <>
      <PageHeader locale={locale} title={cat ? t(locale, `cat${cat}`) : t(locale, 'procurement')} crumbs={[{ label: t(locale, 'procurement') }]} />
      <PageBody>
        <nav aria-label={t(locale, 'allCategories')} className="-mx-4 sm:mx-0">
          <ul className="scroll-x flex gap-2 px-4 pb-1 sm:flex-wrap sm:px-0">
            <li className="shrink-0"><Link href={pill('')} aria-current={!cat ? 'page' : undefined} className={tab}>{t(locale, 'allCategories')}</Link></li>
            {PROC_CATS.map((c) => (
              <li key={c} className="shrink-0"><Link href={pill(c)} aria-current={cat === c ? 'page' : undefined} className={tab}>{t(locale, `cat${c}`)}</Link></li>
            ))}
          </ul>
        </nav>

        <form method="get" action={base} role="search" className="mt-5 grid gap-3 rounded-xl border border-line bg-tint p-4 md:grid-cols-12 md:items-end">
          {cat && <input type="hidden" name="cat" value={cat} />}
          <div className="md:col-span-6">
            <label htmlFor="q" className="mb-1 block text-[0.9375rem] font-semibold">{t(locale, 'search')}</label>
            <input id="q" type="search" name="q" defaultValue={q} placeholder={t(locale, 'searchPlaceholder')} className="input" />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="year" className="mb-1 block text-[0.9375rem] font-semibold">{t(locale, 'fiscalYear')}</label>
            <select id="year" key={year} name="year" defaultValue={year} className="input">
              <option value="all">{t(locale, 'allYears')}</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="md:col-span-3">
            <button type="submit" className="btn btn-primary w-full">{t(locale, 'search')}</button>
          </div>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-muted" role="status">{t(locale, 'results', { n: res.totalDocs })}</p>
          {filtered && <Link href={cat ? `${base}?cat=${cat}` : base} className="link-more">{t(locale, 'clearFilters')}</Link>}
        </div>

        {res.docs.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-line p-8 text-center">
            <p className="font-medium">{t(locale, 'noResults')}</p>
            {filtered && <Link href={cat ? `${base}?cat=${cat}` : base} className="btn btn-outline btn-sm mt-4">{t(locale, 'clearFilters')}</Link>}
          </div>
        ) : (
          <ul className="rows mt-1">
            {res.docs.map((d: any) => {
              const pdf = mediaOf(d.pdfFile)
              const pages: string[] = Array.isArray(d.renderedPdfPageUrls) ? d.renderedPdfPageUrls : []
              const size = formatBytes(pdf?.filesize)
              const ext = /^https?:\/\//i.test(d.externalUrl || '')
              const dp = dateParts(d.publishedDate, locale)
              const pubDate = d.publishedDate ? new Date(d.publishedDate) : null
              const pubYear = pubDate && !isNaN(pubDate.getTime())
                ? (locale === 'th' ? String(pubDate.getFullYear() + 543) : String(pubDate.getFullYear()))
                : ''
              return (
                <li key={d.id} className="px-1 py-5 sm:px-3">
                  <div className="flex gap-4">
                    <time dateTime={d.publishedDate} className="date-leaf" aria-label={formatDate(d.publishedDate, locale)}>
                      <span className="font-heading text-2xl font-bold leading-none text-brand" aria-hidden="true">{dp.day}</span>
                      <span className="mt-1 text-[0.875rem] leading-none text-muted" aria-hidden="true">{dp.month}</span>
                      {pubYear && <span className="mt-1 text-[0.8125rem] font-semibold leading-none text-muted" aria-hidden="true">{pubYear}</span>}
                    </time>
                    <div className="min-w-0 flex-1">
                      <span className="badge">{t(locale, `cat${d.category}`)}</span>
                      <h2 className="mt-1.5 text-[1.0625rem] font-bold leading-snug sm:text-lg">{d.title}</h2>
                      <p className="mt-1 text-[1rem] text-muted">
                        {t(locale, 'fiscalYear')} {d.fiscalYear}
                      </p>
                      {(pdf?.url || ext) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {pdf?.url && (
                            <>
                              <InteractivePdfTrigger
                                pdfUrl={pdf.url}
                                downloadUrl={pdf.url}
                                title={d.title}
                                locale={locale}
                                ariaLabel={`${locale === 'th' ? 'เปิดอ่าน PDF' : 'Read PDF'} ${d.title}`}
                                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#e5a00d] px-3.5 py-2 text-sm font-bold text-[#0a2618] shadow-sm transition hover:brightness-105"
                              >
                                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                                </svg>
                                <span>{locale === 'th' ? 'เปิดอ่าน PDF' : 'Read PDF'}</span>
                              </InteractivePdfTrigger>
                              <a href={pdf.url} download target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
                                {t(locale, 'download')} PDF{size ? ` (${size})` : ''}
                                <span className="sr-only"> {d.title} {t(locale, 'opensNewTab')}</span>
                              </a>
                            </>
                          )}
                          {ext && (
                            <a href={d.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                              {t(locale, 'externalLink')} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {pages.length > 0 && (
                    <details className="mt-3 sm:pl-20">
                      <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-semibold text-brand">{t(locale, 'pdfPreview')}</summary>
                      <PdfDocumentViewer title={d.title} pdfDownloadUrl={pdf?.url} pageImageUrls={pages} fileSize={pdf?.filesize} locale={locale} />
                    </details>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        <Pagination locale={locale} basePath={base} query={{ cat: cat || undefined, year: year !== defaultYear ? year : undefined, q: q || undefined }} page={res.page || 1} totalPages={res.totalPages || 1} />
      </PageBody>
    </>
  )
}