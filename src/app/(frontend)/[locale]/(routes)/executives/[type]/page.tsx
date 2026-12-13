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
    collection: 'executives',
    where: { recordType: { equals: recordType } },
    sort: recordType === 'directory' ? '-orderNumber' : 'orderNumber', // ทำเนียบ: ปัจจุบัน → อดีต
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
                <Link href={`/${locale}/executives/${k}`} aria-current={k === recordType ? 'page' : undefined} className="btn btn-sm btn-outline aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg">
                  {t(locale, k === 'current' ? 'execCurrent' : 'execDirectory')}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {res.docs.length === 0 && <p className="text-muted">{t(locale, 'noItems')}</p>}

        {recordType === 'current' ? (
          // การ์ดภาพบุคคลแนวตั้ง จัดเป็นกริด (ไม่ใช่การ์ดแนวนอนยาวต่อคน)
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {res.docs.map((ex: any, i: number) => {
              const m = mediaOf(ex.mediaAttachment?.uploadedMedia)
              const isImage = m?.mimeType?.startsWith('image/')
              return (
                <li key={ex.id} className={`card overflow-hidden !p-0 ${i === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
                  <div className="aspect-[3/4] bg-line">
                    {isImage && m?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt={ex.fullName} loading={i < 4 ? 'eager' : 'lazy'} className="h-full w-full object-cover object-top" />
                    ) : (
                      <SafeVideoEmbed uploadedFileUrl={m?.url} mimeType={m?.mimeType} videoUrl={ex.mediaAttachment?.externalVideoUrl} title={ex.fullName} locale={locale} />
                    )}
                  </div>
                  <div className="p-5">
                    <h2 className="text-lg font-bold">{ex.fullName}</h2>
                    <p className="mt-1 text-[0.95rem] text-muted">{ex.position}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          res.docs.length > 0 && (
            // ทำเนียบ: ไทม์ไลน์แนวตั้ง เรียงจากปัจจุบันไปอดีต — ปีที่ดำรงตำแหน่งอยู่ด้านซ้าย รูปเล็ก + รายละเอียดอยู่ด้านขวา
            <ol className="relative ml-2 border-l-2 border-accent sm:ml-4">
              {res.docs.map((ex: any, i: number) => {
                const m = mediaOf(ex.mediaAttachment?.uploadedMedia)
                const img = m?.mimeType?.startsWith('image/') && m.url ? m.url : null
                return (
                  <li key={ex.id} className="relative pb-8 pl-6 last:pb-0 sm:pl-8">
                    <span aria-hidden="true" className="absolute -left-[0.4375rem] top-2 h-3 w-3 rounded-full bg-accent ring-4 ring-page" />
                    <p className="font-heading text-lg font-bold text-brand sm:text-xl">{ex.termPeriod || '—'}</p>
                    <div className="mt-3 flex gap-4 sm:gap-5">
                      <div className="h-28 w-[5.25rem] shrink-0 overflow-hidden rounded-lg border border-line bg-tint sm:h-36 sm:w-28">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={img} alt={ex.fullName} loading={i < 4 ? 'eager' : 'lazy'} className="h-full w-full object-cover object-top" />
                        ) : (
                          <span aria-hidden="true" className="flex h-full w-full items-end justify-center text-muted">
                            <svg viewBox="0 0 24 24" width="72%" fill="currentColor" opacity=".35"><circle cx="12" cy="8" r="4" /><path d="M4 22c0-4.4 3.6-8 8-8s8 3.6 8 8z" /></svg>
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 self-center">
                        <span className="badge badge-accent">{t(locale, 'order')} {ex.orderNumber}</span>
                        <h2 className="mt-2 text-lg font-bold leading-snug sm:text-xl">{ex.fullName}</h2>
                        <p className="mt-1 text-[1.0625rem] text-muted">{ex.position}</p>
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
