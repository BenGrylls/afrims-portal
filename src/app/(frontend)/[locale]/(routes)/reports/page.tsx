import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'reports') }
}

export default async function ReportsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const payload = await getPayloadClient()
  const [reports, projects] = await Promise.all([
    payload.find({ collection: 'projects-and-reports', where: { itemType: { equals: 'annual_report' } }, sort: '-tag', limit: 50, locale, depth: 1 }),
    payload.find({ collection: 'projects-and-reports', where: { itemType: { equals: 'project' } }, sort: '-createdAt', limit: 50, locale, depth: 0 }),
  ])

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'reports')} crumbs={[{ label: t(locale, 'reports') }]} />
      <PageBody>
        <h2 className="section-title">{t(locale, 'annualReport')}</h2>
        {reports.docs.length === 0 ? (
          <p className="mt-4 text-muted">{t(locale, 'noItems')}</p>
        ) : (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reports.docs.map((r: any) => {
              const cover = mediaOf(r.mediaAttachment?.uploadedMedia)
              return (
                <li key={r.id} className="card flex gap-4">
                  <span className="block h-36 w-28 shrink-0 overflow-hidden rounded-lg bg-line">
                    {cover?.mimeType?.startsWith('image/') && cover.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="badge badge-accent self-start">{r.tag}</span>
                    <Link href={`/${locale}/reports/${r.id}`} className="mt-2 font-heading font-bold text-ink no-underline hover:underline">{r.title}</Link>
                    <Link href={`/${locale}/reports/${r.id}`} className="btn btn-primary btn-sm mt-auto self-start">{t(locale, 'open')}</Link>
                  </span>
                </li>
              )
            })}
          </ul>
        )}

        <h2 className="section-title mt-14">{t(locale, 'project')}</h2>
        {projects.docs.length === 0 ? (
          <p className="mt-4 text-muted">{t(locale, 'noItems')}</p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.docs.map((pr: any) => {
              const ext = /^https?:\/\//i.test(pr.externalUrl || '')
              const inner = (
                <>
                  <span className="badge self-start">{pr.tag}</span>
                  <span className="mt-2 font-heading font-bold">{pr.title}{ext && <span aria-hidden="true"> ↗</span>}</span>
                  <span className="mt-1 text-[0.95rem] text-muted">{pr.summary}</span>
                </>
              )
              return (
                <li key={pr.id}>
                  {ext ? (
                    <a href={pr.externalUrl} target="_blank" rel="noopener noreferrer" className="card card-link flex h-full flex-col">{inner}<span className="sr-only"> {t(locale, 'opensNewTab')}</span></a>
                  ) : (
                    <Link href={`/${locale}/reports/${pr.id}`} className="card card-link flex h-full flex-col">{inner}</Link>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}
