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
  const where: any = q
    ? {
        and: [
          { subPageCategory: { equals: key } },
          {
            or: [
              { title: { contains: q } },
              { summary: { contains: q } },
              { department: { contains: q } },
            ],
          },
        ],
      }
    : { subPageCategory: { equals: key } }

  const res = await payload.find({
    collection: 'lab-articles',
    where,
    sort: 'orderNumber',
    limit: 100,
    locale,
    depth: 0,
  })

  const base = `/${locale}/labs/${key}`
  const searchPlaceholder = locale === 'th' ? 'ค้นหาชื่อรายการตรวจ หรือชื่อแผนก...' : 'Search lab services or departments...'

  const idx = LAB_KEYS.indexOf(key)
  const prevCat = idx > 0 ? LAB_KEYS[idx - 1] : null
  const nextCat = idx >= 0 && idx < LAB_KEYS.length - 1 ? LAB_KEYS[idx + 1] : null

  return (
    <>
      <PageHeader
        locale={locale}
        title={t(locale, `lab${key}`)}
        lead={t(locale, `labdesc${key}`)}
        crumbs={[{ label: t(locale, 'labs') }, { label: t(locale, `lab${key}`) }]}
      />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* เมนู 5 หมวดบริการแบบ Responsive แพลตเทิร์นเดียวกับหน้าเกี่ยวกับเราและหน่วยงานภายใน */}
          <aside className="min-w-0 lg:col-span-3">
            <nav
              aria-label={t(locale, 'labs')}
              className="lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:p-3 lg:shadow-sm"
            >
              <p className="hidden px-3 pb-2 text-xs font-bold uppercase tracking-wider text-muted lg:block">
                {t(locale, 'labs')}
              </p>
              <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                {LAB_KEYS.map((k) => (
                  <li key={k} className="shrink-0">
                    <Link
                      href={`/${locale}/labs/${k}`}
                      aria-current={k === key ? 'page' : undefined}
                      className="inline-flex min-h-[44px] items-center justify-between whitespace-nowrap rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink no-underline transition hover:border-brand/40 hover:bg-tint hover:text-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand-fg lg:flex lg:w-full lg:whitespace-normal lg:border-transparent lg:bg-transparent lg:px-3.5"
                    >
                      <span>{t(locale, `lab${k}`)}</span>
                      <span aria-hidden="true" className="hidden text-xs opacity-70 lg:inline">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* พื้นที่ค้นหาและรายการบริการตรวจ */}
          <div className="min-w-0 lg:col-span-9">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <form method="get" action={base} role="search" className="flex w-full max-w-lg items-center gap-2">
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
                    id="lab-q"
                    type="search"
                    name="q"
                    defaultValue={q}
                    placeholder={searchPlaceholder}
                    aria-label={t(locale, 'labSearch')}
                    className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
                >
                  {t(locale, 'search')}
                </button>
                {q && (
                  <Link
                    href={base}
                    className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface px-3.5 text-sm font-medium text-muted no-underline transition hover:border-brand hover:text-brand"
                  >
                    {t(locale, 'clearFilters')}
                  </Link>
                )}
              </form>

              <p className="text-sm text-muted" role="status">
                {t(locale, 'results', { n: res.totalDocs })}
              </p>
            </div>

            {res.docs.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
                <p className="font-medium text-muted">{t(locale, q ? 'noResults' : 'noItems')}</p>
                {q && (
                  <Link
                    href={base}
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-brand no-underline hover:border-brand"
                  >
                    {t(locale, 'clearFilters')}
                  </Link>
                )}
              </div>
            ) : (
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {res.docs.map((it: any) => {
                  const kind = it.kind || 'service'
                  const ext = kind === 'link' && /^https?:\/\//i.test(it.externalLink || '')
                  const cardClass =
                    'group flex h-full items-start gap-4 rounded-2xl border border-line bg-surface p-5 text-ink no-underline shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

                  const inner = (
                    <>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tint text-brand transition group-hover:bg-brand group-hover:text-brand-fg">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={LAB_KIND_ICONS[kind] || LAB_KIND_ICONS.service} />
                        </svg>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="badge text-xs">{t(locale, `labKind${kind}`)}</span>
                          {it.department && <span className="text-xs font-medium text-muted sm:text-sm">{it.department}</span>}
                        </span>
                        <span className="mt-2 block font-heading text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand sm:text-lg">
                          {it.title}
                        </span>
                        {it.summary && (
                          <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-muted">{it.summary}</span>
                        )}
                        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-brand">
                          <span>
                            {ext
                              ? locale === 'th'
                                ? 'เปิดระบบภายนอก'
                                : 'Open external system'
                              : locale === 'th'
                                ? 'ดูรายละเอียด'
                                : 'View details'}
                          </span>
                          <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
                            {ext ? '↗' : '→'}
                          </span>
                          {ext && <span className="sr-only"> {t(locale, 'opensNewTab')}</span>}
                        </span>
                      </span>
                    </>
                  )

                  return (
                    <li key={it.id}>
                      {ext ? (
                        <a href={it.externalLink} target="_blank" rel="noopener noreferrer" className={cardClass}>
                          {inner}
                        </a>
                      ) : (
                        <Link href={`${base}/${it.id}`} className={cardClass}>
                          {inner}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}

            {(prevCat || nextCat) && (
              <nav
                aria-label={locale === 'th' ? 'เปลี่ยนหมวดบริการตรวจ' : 'Lab category navigation'}
                className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
              >
                {prevCat ? (
                  <Link
                    href={`/${locale}/labs/${prevCat}`}
                    className="group flex min-h-[56px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3 text-left no-underline transition hover:border-brand hover:shadow-sm"
                  >
                    <span className="text-xs font-medium text-muted">
                      ← {locale === 'th' ? 'หมวดก่อนหน้า' : 'Previous'}
                    </span>
                    <span className="mt-0.5 font-heading text-sm font-bold text-ink group-hover:text-brand sm:text-base">
                      {t(locale, `lab${prevCat}`)}
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextCat && (
                  <Link
                    href={`/${locale}/labs/${nextCat}`}
                    className="group flex min-h-[56px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3 text-right no-underline transition hover:border-brand hover:shadow-sm"
                  >
                    <span className="text-xs font-medium text-muted">
                      {locale === 'th' ? 'หมวดถัดไป' : 'Next'} →
                    </span>
                    <span className="mt-0.5 font-heading text-sm font-bold text-ink group-hover:text-brand sm:text-base">
                      {t(locale, `lab${nextCat}`)}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </PageBody>
    </>
  )
}