import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/data'
import { formatDate, formatDateRange, t, toLocale } from '@/lib/i18n'
import { coverUrlOf } from '@/lib/media'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Pagination } from '@/components/Pagination'

export const dynamic = 'force-dynamic'

const PER_PAGE = 12

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'news') }
}

export default async function NewsIndex({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ page?: string; q?: string }>
}) {
  const locale = toLocale((await params).locale)
  const sp = await searchParams
  const page = Math.max(1, parseInt(sp.page || '1', 10) || 1)
  const q = (sp.q || '').trim()

  const payload = await getPayloadClient()
  const where: any = q
    ? {
        and: [
          { itemType: { equals: 'news' } },
          {
            or: [
              { title: { contains: q } },
              { summary: { contains: q } },
              { tag: { contains: q } },
            ],
          },
        ],
      }
    : { itemType: { equals: 'news' } }

  const res = await payload.find({
    collection: 'projects-and-reports',
    where,
    sort: '-publishedDate',
    limit: 500,
    pagination: false,
    locale,
    depth: 1,
  })

  // เรียงตามวันที่จัดกิจกรรมจริง (eventDate) ก่อน หากไม่ได้กรอกค่อยใช้วันที่เผยแพร่
  const sorted = [...(res.docs as any[])].sort((a, b) => {
    const da = new Date(a.eventDate || a.publishedDate || a.createdAt || 0).getTime()
    const db = new Date(b.eventDate || b.publishedDate || b.createdAt || 0).getTime()
    return db - da
  })

  const totalDocs = sorted.length
  const totalPages = Math.max(1, Math.ceil(totalDocs / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const docs = sorted.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const searchPlaceholder = locale === 'th' ? 'ค้นหาข่าวประชาสัมพันธ์หรือกิจกรรม...' : 'Search news and activities...'
  const searchBtnLabel = locale === 'th' ? 'ค้นหา' : 'Search'
  const clearLabel = locale === 'th' ? 'ล้างการค้นหา' : 'Clear'
  const countText =
    locale === 'th'
      ? q
        ? `พบ ${totalDocs} รายการสำหรับ "${q}"`
        : `ทั้งหมด ${totalDocs} รายการ`
      : q
        ? `${totalDocs} results for "${q}"`
        : `${totalDocs} items`

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'news')} crumbs={[{ label: t(locale, 'news') }]} />
      <PageBody>
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form method="get" action={`/${locale}/news`} role="search" className="flex w-full max-w-md items-center gap-2">
            <div className="relative flex-1">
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
                type="search"
                name="q"
                defaultValue={q}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-11 w-full rounded-lg border border-line bg-surface pl-10 pr-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
            >
              {searchBtnLabel}
            </button>
            {q && (
              <Link
                href={`/${locale}/news`}
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface px-3 text-sm font-medium text-muted no-underline transition hover:border-brand hover:text-brand"
              >
                {clearLabel}
              </Link>
            )}
          </form>

          <p className="text-sm text-muted">{countText}</p>
        </div>

        {docs.length === 0 ? (
          <div className="card py-12 text-center">
            <p className="text-base text-muted">{t(locale, 'noItems')}</p>
            {q && (
              <Link
                href={`/${locale}/news`}
                className="mt-4 inline-flex items-center justify-center rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-brand no-underline hover:border-brand"
              >
                {clearLabel}
              </Link>
            )}
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((n: any) => {
              const cover = coverUrlOf(n)
              return (
                <li key={n.id}>
                  <Link
                    href={`/${locale}/news/${n.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink no-underline shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <span className="relative block aspect-[16/10] overflow-hidden bg-tint">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-brand/30" aria-hidden="true">
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="16" rx="2" />
                            <path d="m3 16 5-5 4 4 3-3 6 6" />
                            <circle cx="8.5" cy="9.5" r="1.5" />
                          </svg>
                        </span>
                      )}
                      <time
                        dateTime={n.eventDate || n.publishedDate || n.createdAt}
                        className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-lg bg-dark/85 px-2.5 py-1 text-xs font-semibold text-dark-fg backdrop-blur-sm sm:text-sm"
                      >
                        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="5" width="18" height="16" rx="2" />
                          <path d="M3 10h18M8 3v4M16 3v4" />
                        </svg>
                        <span>{n.eventDate ? formatDateRange(n.eventDate, n.eventEndDate, locale) : formatDate(n.publishedDate || n.createdAt, locale)}</span>
                      </time>
                    </span>

                    <div className="flex flex-1 flex-col p-5">
                      {n.tag && <span className="badge mb-2 self-start text-xs">{n.tag}</span>}
                      <h2 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                        {n.title}
                      </h2>
                      {n.summary && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{n.summary}</p>
                      )}
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand">
                        <span>{locale === 'th' ? 'อ่านรายละเอียด' : 'Read more'}</span>
                        <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}

        <Pagination locale={locale} basePath={`/${locale}/news`} query={q ? { q } : {}} page={safePage} totalPages={totalPages} />
      </PageBody>
    </>
  )
}