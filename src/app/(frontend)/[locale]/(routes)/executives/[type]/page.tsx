import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; type: string }> }): Promise<Metadata> {
  const { locale, type } = await params
  return { title: t(toLocale(locale), type === 'directory' ? 'execDirectory' : 'execCurrent') }
}

export default async function ExecutivesPage({ params }: { params: Promise<{ locale: string; type: string }> }) {
  const { locale: l, type } = await params
  const locale = toLocale(l)
  const recordType = type === 'directory' ? 'directory' : 'current'
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: (type === 'directory' ? 'past-executives' : 'executives') as any,
    sort: type === 'directory' ? '-orderNumber' : 'orderNumber', // เรียงตามลำดับที่กำหนดใน CMS (ปัจจุบัน → อดีต)
    locale,
    limit: 100,
    depth: 1,
  })
  const title = t(locale, recordType === 'current' ? 'execCurrent' : 'execDirectory')

  return (
    <>
      <PageHeader locale={locale} title={title} crumbs={[{ label: t(locale, 'executives') }, { label: title }]} />
      <PageBody>
        <nav aria-label={t(locale, 'executives')} className="mb-8">
          <ul className="flex flex-wrap gap-2">
            {(['current', 'directory'] as const).map((k) => (
              <li key={k}>
                <Link
                  href={`/${locale}/executives/${k}`}
                  aria-current={k === recordType ? 'page' : undefined}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink no-underline transition hover:border-brand hover:text-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
                >
                  {t(locale, k === 'current' ? 'execCurrent' : 'execDirectory')}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {res.docs.length === 0 && <p className="text-muted">{t(locale, 'noItems')}</p>}

        {recordType === 'current' ? (
          res.docs.length > 0 && (
            <div className="space-y-8">
              {/* ผู้อำนวยการ (ท่านแรก) จัดกึ่งกลางเด่นด้านบน — ความสูงเท่ากับการ์ดรอง ผอ. */}
              {(() => {
                const chief: any = res.docs[0]
                const m = mediaOf(chief.mediaAttachment?.uploadedMedia)
                const isImage = m?.mimeType?.startsWith('image/')
                return (
                  <div className="mx-auto max-w-xl">
                    <article className="overflow-hidden rounded-2xl border border-brand/30 bg-surface shadow-sm transition hover:shadow-md sm:grid sm:h-[19rem] sm:grid-cols-12">
                      <div className="aspect-[3/4] bg-tint sm:col-span-5 sm:aspect-auto sm:h-full">
                        {isImage && m?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={m.url} alt={chief.fullName} loading="eager" className="h-full w-full object-cover object-top" />
                        ) : (
                          <SafeVideoEmbed uploadedFileUrl={m?.url} mimeType={m?.mimeType} videoUrl={chief.mediaAttachment?.externalVideoUrl} title={chief.fullName} locale={locale} />
                        )}
                      </div>
                      <div className="flex flex-col justify-center p-6 text-center sm:col-span-7 sm:p-7 sm:text-left">
                        <span className="inline-block self-center rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand sm:self-start">
                          {locale === 'th' ? 'ผู้อำนวยการ' : 'Director'}
                        </span>
                        <h2 className="mt-3 font-heading text-xl font-bold leading-snug text-ink sm:text-2xl">{chief.fullName}</h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{chief.position}</p>
                      </div>
                    </article>
                  </div>
                )
              })()}

              {/* รองผู้อำนวยการ / ผู้บริหารท่านอื่นๆ — ความสูงเท่ากับการ์ดผู้อำนวยการ */}
              {res.docs.length > 1 && (
                <ul className="mx-auto grid max-w-xl gap-6 lg:max-w-6xl lg:grid-cols-2">
                  {res.docs.slice(1).map((ex: any, i: number) => {
                    const m = mediaOf(ex.mediaAttachment?.uploadedMedia)
                    const isImage = m?.mimeType?.startsWith('image/')
                    return (
                      <li
                        key={ex.id}
                        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md sm:grid sm:h-[19rem] sm:grid-cols-12"
                      >
                        <div className="aspect-[3/4] bg-tint sm:col-span-5 sm:aspect-auto sm:h-full">
                          {isImage && m?.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={m.url} alt={ex.fullName} loading={i < 3 ? 'eager' : 'lazy'} className="h-full w-full object-cover object-top" />
                          ) : (
                            <SafeVideoEmbed uploadedFileUrl={m?.url} mimeType={m?.mimeType} videoUrl={ex.mediaAttachment?.externalVideoUrl} title={ex.fullName} locale={locale} />
                          )}
                        </div>
                        <div className="flex flex-col justify-center p-6 text-center sm:col-span-7 sm:p-7 sm:text-left">
                          <h2 className="font-heading text-lg font-bold leading-snug text-ink sm:text-xl">{ex.fullName}</h2>
                          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{ex.position}</p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        ) : (
          res.docs.length > 0 && (
            // ทำเนียบผู้บังคับบัญชา: ไทม์ไลน์แบบการ์ด เรียงจากปัจจุบันไปอดีต
            <ol className="relative ml-2 space-y-5 border-l-2 border-accent/70 pl-5 sm:ml-4 sm:pl-7">
              {res.docs.map((ex: any, i: number) => {
                const m = mediaOf(ex.mediaAttachment?.uploadedMedia)
                const img = m?.mimeType?.startsWith('image/') && m.url ? m.url : null
                const hasOrderInPosition = /ลำดับที่|No\./i.test(ex.position || '')
                return (
                  <li key={ex.id} className="relative">
                    <span aria-hidden="true" className="absolute -left-[1.68rem] top-6 h-3.5 w-3.5 rounded-full border-2 border-surface bg-accent shadow-sm sm:-left-[2.18rem]" />
                    <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-brand/30 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-full bg-brand/10 px-3 py-1 font-heading text-xs font-bold text-brand sm:text-sm">
                          {ex.termPeriod || '—'}
                        </span>
                        {!hasOrderInPosition && ex.orderNumber != null && (
                          <span className="badge badge-accent text-xs">{t(locale, 'order')} {ex.orderNumber}</span>
                        )}
                      </div>
                      <div className="mt-3.5 flex items-center gap-4 sm:gap-5">
                        <div className="h-28 w-[5.25rem] shrink-0 overflow-hidden rounded-xl border border-line bg-tint sm:h-36 sm:w-28">
                          {img ? (
                            <a href={img} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img} alt={ex.fullName} loading={i < 4 ? 'eager' : 'lazy'} className="h-full w-full object-cover object-top transition-transform duration-300 hover:scale-105" />
                            </a>
                          ) : (
                            <span aria-hidden="true" className="flex h-full w-full items-end justify-center text-muted">
                              <svg viewBox="0 0 24 24" width="72%" fill="currentColor" opacity=".35"><circle cx="12" cy="8" r="4" /><path d="M4 22c0-4.4 3.6-8 8-8s8 3.6 8 8z" /></svg>
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="font-heading text-lg font-bold leading-snug text-ink sm:text-xl">{ex.fullName}</h2>
                          <p className="mt-1 text-sm leading-relaxed text-muted sm:text-base">{ex.position}</p>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          )
        )}
      </PageBody>
    </>
  )
}