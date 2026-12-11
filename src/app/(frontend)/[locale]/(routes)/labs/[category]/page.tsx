import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { LAB_KEYS, type LabKey } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Rich } from '@/components/Rich'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string }> }): Promise<Metadata> {
  const { locale, category } = await params
  const l = toLocale(locale)
  return (LAB_KEYS as readonly string[]).includes(category) ? { title: t(l, `lab${category}`), description: t(l, `labdesc${category}`) } : {}
}

export default async function LabCategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale: l, category } = await params
  const locale = toLocale(l)
  if (!(LAB_KEYS as readonly string[]).includes(category)) notFound()
  const key = category as LabKey

  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'lab-articles',
    where: { subPageCategory: { equals: key } },
    sort: 'createdAt',
    limit: 100,
    locale,
    depth: 1,
  })

  return (
    <>
      <PageHeader locale={locale} title={t(locale, `lab${key}`)} lead={t(locale, `labdesc${key}`)} crumbs={[{ label: t(locale, 'labs') }, { label: t(locale, `lab${key}`) }]} />
      <PageBody>
        {/* สลับหมวดบริการ — ลิงก์จริง ไม่ใช่ state */}
        <nav aria-label={t(locale, 'labs')} className="mb-8">
          <ul className="flex flex-wrap gap-2">
            {LAB_KEYS.map((k) => (
              <li key={k}>
                <Link
                  href={`/${locale}/labs/${k}`}
                  aria-current={k === key ? 'page' : undefined}
                  className="btn btn-sm btn-outline aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
                >
                  {t(locale, `lab${k}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {res.docs.length === 0 && <p className="text-muted">{t(locale, 'noItems')}</p>}

        <div className="space-y-8">
          {res.docs.map((item: any) => {
            const media = mediaOf(item.mediaAttachment?.uploadedMedia)
            const pdf = mediaOf(item.pdfDocument)
            const fees: any[] = Array.isArray(item.feeRates) ? item.feeRates : []
            return (
              <article key={item.id} className="card">
                {item.department && <p className="badge">{item.department}</p>}
                <h2 className="mt-2 text-2xl font-bold">{item.title}</h2>
                {item.summary && <p className="mt-2 text-lg text-muted">{item.summary}</p>}

                {item.detailsText && (
                  <div className="mt-5">
                    <h3 className="text-lg font-bold">{t(locale, 'labDetails')}</h3>
                    <p className="mt-2 max-w-[46rem] whitespace-pre-line leading-[1.85]">{item.detailsText}</p>
                  </div>
                )}

                <div className="mt-4"><Rich data={item.content} /></div>

                {fees.length > 0 && (
                  <div className="table-wrap mt-6">
                    <table className="data-table">
                      <caption className="px-4 py-3 text-left font-heading text-lg font-bold">{t(locale, 'labFee')}</caption>
                      <thead>
                        <tr><th scope="col">{t(locale, 'labTest')}</th><th scope="col" className="text-right">{t(locale, 'labFee')}</th></tr>
                      </thead>
                      <tbody>
                        {fees.map((f, i) => (
                          <tr key={f.id || i}><td>{f.testItem}</td><td className="whitespace-nowrap text-right font-semibold">{f.price}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <SafeVideoEmbed uploadedFileUrl={media?.url} mimeType={media?.mimeType} alt={media?.alt} videoUrl={item.mediaAttachment?.externalVideoUrl} title={item.title} locale={locale} />
                <PdfDocumentViewer title={item.title} pdfDownloadUrl={pdf?.url} pageImageUrls={item.renderedPdfPageUrls} fileSize={pdf?.filesize} locale={locale} />

                {/^https?:\/\//i.test(item.externalLink || '') && (
                  <a href={item.externalLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm mt-3">
                    {t(locale, 'externalLink')} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                  </a>
                )}
              </article>
            )
          })}
        </div>
      </PageBody>
    </>
  )
}
