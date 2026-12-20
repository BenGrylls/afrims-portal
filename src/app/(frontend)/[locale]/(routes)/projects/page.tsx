import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  return { title: locale === 'th' ? 'โครงการเด่น' : 'Our Projects' }
}

export default async function ProjectsIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const payload = await getPayloadClient()

  let docs: any[] = []
  try {
    const res = await payload.find({
      collection: 'projects' as any,
      where: { published: { equals: true } },
      sort: 'orderNumber',
      limit: 60,
      locale,
      fallbackLocale: locale === 'th' ? 'en' : 'th',
      depth: 1,
    })
    docs = res.docs as any[]
  } catch {
    docs = []
  }

  const pageTitle = locale === 'th' ? 'โครงการเด่น' : 'Our Projects'
  const pageLead =
    locale === 'th'
      ? 'โครงการวิจัยและพัฒนาที่สำคัญของสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร'
      : 'Key medical research and development initiatives at AFRIMS'

  return (
    <>
      <PageHeader locale={locale} title={pageTitle} lead={pageLead} crumbs={[{ label: pageTitle }]} />
      <PageBody>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">{pageTitle}</h2>
          <span className="inline-flex items-center rounded-full bg-tint px-3 py-1 text-xs font-semibold text-muted">
            {docs.length} {locale === 'th' ? 'โครงการ' : 'projects'}
          </span>
        </div>

        {docs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-medium text-muted">{t(locale, 'noItems')}</p>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((proj: any) => {
              const img = mediaOf(proj.coverImage)
              return (
                <li key={proj.id}>
                  <Link
                    href={`/${locale}/projects/${proj.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-tint">
                      {img?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img.url}
                          alt={img.alt || proj.title || ''}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-brand/40">
                          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                            <path d="M9 3h6M10 3v5.4L5.2 16.8A2 2 0 006.9 20h10.2a2 2 0 001.7-3.2L14 8.4V3" />
                          </svg>
                        </div>
                      )}
                      {proj.tag && (
                        <span className="absolute left-3 top-3 rounded-full bg-dark/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                          {proj.tag}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="line-clamp-2 font-heading text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                        {proj.title}
                      </h3>
                      {proj.summary && (
                        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                          {proj.summary}
                        </p>
                      )}
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                        <span>{locale === 'th' ? 'อ่านรายละเอียด' : 'Read more'}</span>
                        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}