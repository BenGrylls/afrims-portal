import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatDate, t, toLocale } from '@/lib/i18n'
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
              const cover = mediaOf(n.mediaAttachment?.uploadedMedia)
              return (
                <li key={n.id}>
                  <Link href={`/${locale}/news/${n.id}`} className="group block h-full text-ink no-underline">
                    <span className="block aspect-[16/10] overflow-hidden rounded-xl bg-line">
                      {cover?.mimeType?.startsWith('image/') && cover.url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cover.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                      )}
                    </span>
                    <time dateTime={n.publishedDate || n.createdAt} className="mt-3 block text-[0.9375rem] text-muted">{formatDate(n.publishedDate || n.createdAt, locale)}</time>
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
