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
    sort: 'orderNumber',
    locale,
    limit: 100,
    depth: 1,
  })
  const title = t(locale, recordType === 'current' ? 'execCurrent' : 'execDirectory')

  return (
    <>
      <PageHeader locale={locale} title={title} crumbs={[{ label: t(locale, 'units') }, { label: title }]} />
      <PageBody>
        <nav aria-label={t(locale, 'units')} className="mb-8">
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
            <div className="table-wrap">
              <table className="data-table">
                <caption className="sr-only">{title}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t(locale, 'order')}</th>
                    <th scope="col">{t(locale, 'rankName')}</th>
                    <th scope="col">{t(locale, 'position')}</th>
                    <th scope="col">{t(locale, 'term')}</th>
                  </tr>
                </thead>
                <tbody>
                  {res.docs.map((ex: any) => (
                    <tr key={ex.id}>
                      <td className="font-semibold">{ex.orderNumber}</td>
                      <th scope="row" className="!bg-transparent font-medium">{ex.fullName}</th>
                      <td>{ex.position}</td>
                      <td className="text-muted">{ex.termPeriod || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </PageBody>
    </>
  )
}
