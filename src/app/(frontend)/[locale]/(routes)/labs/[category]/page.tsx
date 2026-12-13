import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { LAB_KEYS, LAB_KIND_ICONS, type LabKey } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string }> }): Promise<Metadata> {
  const { locale, category } = await params
  const l = toLocale(locale)
  return (LAB_KEYS as readonly string[]).includes(category) ? { title: t(l, `lab${category}`), description: t(l, `labdesc${category}`) } : {}
}

const Chevron = ({ external }: { external?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-muted">
    {external ? <path d="M7 17L17 7M8 7h9v9" /> : <path d="M9 6l6 6-6 6" />}
  </svg>
)

export default async function LabCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; category: string }>
  searchParams: Promise<{ q?: string }>
}) {
  const { locale: l, category } = await params
  const locale = toLocale(l)
  if (!(LAB_KEYS as readonly string[]).includes(category)) notFound()
  const key = category as LabKey
  const q = ((await searchParams).q || '').trim().slice(0, 100)

  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'lab-articles',
    where: { and: [{ subPageCategory: { equals: key } }, ...(q ? [{ title: { like: q } }] : [])] },
    sort: '-createdAt',
    limit: 100,
    locale,
    depth: 0,
  })
  const base = `/${locale}/labs/${key}`

  return (
    <>
      <PageHeader locale={locale} title={t(locale, `lab${key}`)} lead={t(locale, `labdesc${key}`)} crumbs={[{ label: t(locale, 'labs') }, { label: t(locale, `lab${key}`) }]} />
      <PageBody>
        {/* สลับหมวดบริการ — ลิงก์จริง แท็บเลื่อนแนวนอนบนมือถือ */}
        <nav aria-label={t(locale, 'labs')} className="-mx-4 sm:mx-0">
          <ul className="scroll-x flex gap-2 px-4 pb-1 sm:flex-wrap sm:px-0">
            {LAB_KEYS.map((k) => (
              <li key={k} className="shrink-0">
                <Link
                  href={`/${locale}/labs/${k}`}
                  aria-current={k === key ? 'page' : undefined}
                  className="btn btn-sm btn-outline whitespace-nowrap aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
                >
                  {t(locale, `lab${k}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form method="get" action={base} role="search" className="mt-5 flex flex-wrap items-end gap-3">
          <div className="min-w-[14rem] flex-1 sm:max-w-md">
            <label htmlFor="lab-q" className="mb-1 block text-[0.9375rem] font-semibold">{t(locale, 'labSearch')}</label>
            <input id="lab-q" type="search" name="q" defaultValue={q} className="input" />
          </div>
          <button type="submit" className="btn btn-primary">{t(locale, 'search')}</button>
          {q && <Link href={base} className="link-more">{t(locale, 'clearFilters')}</Link>}
        </form>

        <p className="mt-5 text-muted" role="status">{t(locale, 'results', { n: res.totalDocs })}</p>

        {res.docs.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-line p-8 text-center font-medium">{t(locale, q ? 'noResults' : 'noItems')}</p>
        ) : (
          <ul className="rows mt-1">
            {res.docs.map((it: any) => {
              const kind = it.kind || 'service'
              const ext = kind === 'link' && /^https?:\/\//i.test(it.externalLink || '')
              const inner = (
                <>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-tint text-brand">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={LAB_KIND_ICONS[kind] || LAB_KIND_ICONS.service} /></svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="badge">{t(locale, `labKind${kind}`)}</span>
                      {it.department && <span className="text-[0.9375rem] text-muted">{it.department}</span>}
                    </span>
                    <span className="row-title mt-1 block font-heading text-lg font-bold leading-snug">{it.title}</span>
                    {it.summary && <span className="mt-0.5 line-clamp-2 block text-[1rem] text-muted">{it.summary}</span>}
                    {ext && <span className="sr-only"> {t(locale, 'opensNewTab')}</span>}
                  </span>
                  <Chevron external={ext} />
                </>
              )
              return (
                <li key={it.id}>
                  {ext ? (
                    <a href={it.externalLink} target="_blank" rel="noopener noreferrer" className="row-link !items-center">{inner}</a>
                  ) : (
                    <Link href={`${base}/${it.id}`} className="row-link !items-center">{inner}</Link>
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
