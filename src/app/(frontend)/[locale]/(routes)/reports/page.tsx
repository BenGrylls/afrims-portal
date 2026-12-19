import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'reports') }
}

export default async function ReportsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const payload = await getPayloadClient()

  const [reports, projects] = await Promise.all([
    payload.find({
      collection: 'projects-and-reports',
      where: { itemType: { equals: 'annual_report' } },
      sort: '-tag',
      limit: 50,
      locale,
      depth: 1,
    }),
    payload.find({
      collection: 'projects-and-reports',
      where: { itemType: { equals: 'project' } },
      sort: '-createdAt',
      limit: 50,
      locale,
      depth: 0,
    }),
  ])

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'reports')} crumbs={[{ label: t(locale, 'reports') }]} />
      <PageBody>
        {/* แถบทางลัดเลือกดูส่วนรายงานประจำปี หรือโครงการเด่น */}
        <nav aria-label={t(locale, 'reports')} className="mb-8 flex flex-wrap gap-2">
          <a
            href="#annual-reports"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand bg-brand px-4 py-2 text-sm font-semibold text-brand-fg no-underline transition hover:brightness-110"
          >
            <span>{t(locale, 'annualReport')}</span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{reports.docs.length}</span>
          </a>
          <a
            href="#featured-projects"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink no-underline transition hover:border-brand hover:text-brand"
          >
            <span>{t(locale, 'project')}</span>
            <span className="rounded-full bg-tint px-2 py-0.5 text-xs text-muted">{projects.docs.length}</span>
          </a>
        </nav>

        {/* 1. ชั้นหนังสือรายงานประจำปี (PC 4 / iPad 3 / มือถือ 2 คอลัมน์) */}
        <section id="annual-reports" aria-labelledby="annual-reports-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="annual-reports-heading" className="section-title">
              {t(locale, 'annualReport')}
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
                const cover = mediaOf(r.mediaAttachment?.uploadedMedia)
                const pdf = mediaOf(r.pdfDocument)
                const size = formatBytes(pdf?.filesize)

                return (
                  <li
                    key={r.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
                  >
                    <Link
                      href={`/${locale}/reports/${r.id}`}
                      className="relative block aspect-[3/4] overflow-hidden bg-tint"
                    >
                      {cover?.mimeType?.startsWith('image/') && cover.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover.url}
                          alt={r.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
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
                    </Link>

                    <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                      <Link
                        href={`/${locale}/reports/${r.id}`}
                        className="line-clamp-2 font-heading text-sm font-bold leading-snug text-ink no-underline transition-colors group-hover:text-brand sm:text-base"
                      >
                        {r.title}
                      </Link>
                      {size && <p className="mt-1 text-xs text-muted">PDF · {size}</p>}

                      <div className="mt-auto flex flex-col gap-2 pt-3.5 sm:flex-row">
                        <Link
                          href={`/${locale}/reports/${r.id}`}
                          className="btn btn-primary min-h-[42px] flex-1 justify-center px-3 text-xs sm:text-sm"
                        >
                          {locale === 'th' ? 'เปิดอ่าน' : 'Read'}
                        </Link>
                        {pdf?.url && (
                          <a
                            href={pdf.url}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`${t(locale, 'download')} PDF`}
                            aria-label={`${t(locale, 'download')} PDF ${r.title}`}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink no-underline transition hover:border-brand hover:text-brand sm:text-sm"
                          >
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                            </svg>
                            <span className="sm:hidden">{t(locale, 'download')}</span>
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

        {/* 2. โครงการเด่น */}
        <section id="featured-projects" aria-labelledby="featured-projects-heading" className="mt-14">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="featured-projects-heading" className="section-title">
              {t(locale, 'project')}
            </h2>
            <span className="inline-flex items-center rounded-full bg-tint px-3 py-1 text-xs font-semibold text-muted">
              {projects.docs.length} {locale === 'th' ? 'โครงการ' : 'projects'}
            </span>
          </div>

          {projects.docs.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="font-medium text-muted">{t(locale, 'noItems')}</p>
            </div>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.docs.map((pr: any) => {
                const ext = /^https?:\/\//i.test(pr.externalUrl || '')
                const cardClass =
                  'group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 text-ink no-underline shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md'

                const inner = (
                  <>
                    {pr.tag && <span className="badge self-start text-xs">{pr.tag}</span>}
                    <h3 className="mt-2.5 font-heading text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand sm:text-lg">
                      {pr.title}
                    </h3>
                    {pr.summary && (
                      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">{pr.summary}</p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand">
                      <span>
                        {ext
                          ? locale === 'th'
                            ? 'เปิดเว็บไซต์โครงการ'
                            : 'Open project site'
                          : locale === 'th'
                            ? 'ดูรายละเอียด'
                            : 'View details'}
                      </span>
                      <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
                        {ext ? '↗' : '→'}
                      </span>
                      {ext && <span className="sr-only"> {t(locale, 'opensNewTab')}</span>}
                    </span>
                  </>
                )

                return (
                  <li key={pr.id}>
                    {ext ? (
                      <a href={pr.externalUrl} target="_blank" rel="noopener noreferrer" className={cardClass}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={`/${locale}/reports/${pr.id}`} className={cardClass}>
                        {inner}
                      </Link>
                    )}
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