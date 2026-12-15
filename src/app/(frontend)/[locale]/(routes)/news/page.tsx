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
  searchParams: Promise<{ page?: string }>
}) {
  const locale = toLocale((await params).locale)
  const page = Math.max(1, parseInt((await searchParams).page || '1', 10) || 1)
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'projects-and-reports',
    where: { itemType: { equals: 'news' } },
    sort: '-publishedDate',
    page,
    limit: PER_PAGE,
    locale,
    depth: 1,
  })

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'news')} crumbs={[{ label: t(locale, 'news') }]} />
      <PageBody>
        {res.docs.length === 0 ? (
          <p className="text-muted">{t(locale, 'noItems')}</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {res.docs.map((n: any) => {
              const cover = coverUrlOf(n)
              return (
                <li key={n.id}>
                  <Link href={`/${locale}/news/${n.id}`} className="group block h-full text-ink no-underline">
                    <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-line">
                      {cover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
                      )}
                      {/* ป้ายวันที่ทับมุมรูป: ใช้วันที่จัดกิจกรรม ถ้าไม่มีใช้วันที่เผยแพร่ */}
                      <time dateTime={n.eventDate || n.publishedDate || n.createdAt} className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-md bg-dark/90 px-2.5 py-1 text-[0.9375rem] font-semibold text-dark-fg">
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                        {n.eventDate ? formatDateRange(n.eventDate, n.eventEndDate, locale) : formatDate(n.publishedDate || n.createdAt, locale)}
                      </time>
                    </span>
                    <span className="mt-1 line-clamp-3 block font-heading text-lg font-bold leading-snug group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{n.title}</span>
                    <span className="mt-2 line-clamp-3 block text-[1rem] text-muted">{n.summary}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        <Pagination locale={locale} basePath={`/${locale}/news`} query={{}} page={res.page || 1} totalPages={res.totalPages || 1} />
      </PageBody>
    </>
  )
}
