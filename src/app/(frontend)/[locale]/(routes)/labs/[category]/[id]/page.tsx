import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient, getSettings, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { LAB_KEYS, contactOf, telHref, type LabKey } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { ContentBlocks } from '@/components/ContentBlocks'
import { Rich } from '@/components/Rich'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'
import { ShareLinkButton } from '@/components/ShareLinkButton'

export const dynamic = 'force-dynamic'

async function load(id: string, category: string, locale: 'th' | 'en') {
  if (!(LAB_KEYS as readonly string[]).includes(category) || !/^\d+$/.test(id)) return null
  try {
    const payload = await getPayloadClient()
    const doc: any = await payload.findByID({ collection: 'lab-articles', id, locale, depth: 1 })
    return doc && doc.subPageCategory === category ? doc : null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string; id: string }> }): Promise<Metadata> {
  const { locale, category, id } = await params
  const doc = await load(id, category, toLocale(locale))
  return doc ? { title: doc.title, description: doc.summary || undefined } : {}
}

export default async function LabArticlePage({ params }: { params: Promise<{ locale: string; category: string; id: string }> }) {
  const { locale: l, category, id } = await params
  const locale = toLocale(l)
  const doc = await load(id, category, locale)
  if (!doc) notFound()

  const key = category as LabKey
  const kind = doc.kind || 'service'
  const pdf = mediaOf(doc.pdfDocument)
  const media = mediaOf(doc.mediaAttachment?.uploadedMedia)
  const blocks: any[] = Array.isArray(doc.contentBlocks) ? doc.contentBlocks : []
  const fees: any[] = Array.isArray(doc.feeRates) ? doc.feeRates : []
  const ext = /^https?:\/\//i.test(doc.externalLink || '')
  const lead = doc.summary && doc.summary.trim() !== (doc.title || '').trim() ? doc.summary : undefined

  const settings = await getSettings(locale)
  const c = contactOf(settings, locale)
  const tel = telHref(c.phone)

  return (
    <>
      <PageHeader
        locale={locale}
        title={doc.title}
        lead={lead}
        crumbs={[
          { label: t(locale, 'labs') },
          { label: t(locale, `lab${key}`), href: `/${locale}/labs/${key}` },
          { label: doc.title },
        ]}
        meta={
          <span className="flex flex-wrap items-center gap-2">
            <span className="badge">{t(locale, `labKind${kind}`)}</span>
            {doc.department && <span className="text-sm font-medium text-muted">{doc.department}</span>}
          </span>
        }
      />

      <PageBody narrow>
        {/* ทางลัดที่คนใช้บ่อยที่สุด: ดาวน์โหลดเอกสาร PDF / เปิดระบบภายนอก */}
        {(pdf?.url || ext) && (
          <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-tint/70 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:p-5">
            {pdf?.url && (
              <a
                href={pdf.url}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary min-h-[44px] w-full justify-center sm:w-auto"
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                </svg>
                <span>{t(locale, 'download')} PDF</span>
                <span className="sr-only"> {doc.title} {t(locale, 'opensNewTab')}</span>
              </a>
            )}
            {ext && (
              <a
                href={doc.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline min-h-[44px] w-full justify-center bg-surface sm:w-auto"
              >
                <span>{t(locale, 'externalLink')}</span>
                <span aria-hidden="true">↗</span>
                <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
              </a>
            )}
          </div>
        )}

        {blocks.length > 0 ? (
          <ContentBlocks blocks={blocks} locale={locale} title={doc.title} />
        ) : (
          <div className="space-y-6">
            {doc.detailsText && (
              <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
                <h2 className="font-heading text-lg font-bold text-ink sm:text-xl">{t(locale, 'labDetails')}</h2>
                <p className="mt-2.5 max-w-[46rem] whitespace-pre-line text-base leading-[1.85] text-ink">
                  {doc.detailsText}
                </p>
              </section>
            )}

            {doc.content && <Rich data={doc.content} />}

            {fees.length > 0 && (
              <div className="table-wrap overflow-x-auto rounded-2xl border border-line bg-surface shadow-sm">
                <table className="data-table">
                  <caption className="px-4 py-3 text-left font-heading text-lg font-bold">{t(locale, 'labFee')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t(locale, 'labTest')}</th>
                      <th scope="col" className="text-right">{t(locale, 'labFee')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fees.map((f, i) => (
                      <tr key={f.id || i}>
                        <td>{f.testItem}</td>
                        <td className="whitespace-nowrap text-right font-semibold">{f.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <SafeVideoEmbed
              uploadedFileUrl={media?.url}
              mimeType={media?.mimeType}
              alt={media?.alt}
              videoUrl={doc.mediaAttachment?.externalVideoUrl}
              title={doc.title}
              locale={locale}
            />
          </div>
        )}

        {pdf?.url && (
          <div className="mt-8">
            <PdfDocumentViewer
              title={doc.title}
              pdfDownloadUrl={pdf.url}
              pageImageUrls={doc.renderedPdfPageUrls}
              fileSize={pdf.filesize}
              locale={locale}
            />
          </div>
        )}

        {/* กล่องแนะนำการส่งตัวอย่าง / โทรสอบถาม */}
        {doc.showSampleGuide && (
          <aside className="mt-10 rounded-2xl border border-brand/20 bg-tint/80 p-5 sm:p-6" aria-labelledby="how-title">
          <h2 id="how-title" className="font-heading text-lg font-bold text-ink sm:text-xl">
            {t(locale, 'labHowTitle')}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted sm:text-base">{t(locale, 'labHowSub')}</p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            {key !== 'manual' && (
              <Link
                href={`/${locale}/labs/manual`}
                className="btn btn-primary min-h-[44px] w-full justify-center sm:w-auto"
              >
                {t(locale, 'labmanual')}
              </Link>
            )}
            {tel ? (
              <a
                href={tel}
                className="btn btn-outline min-h-[44px] w-full justify-center gap-2 bg-surface sm:w-auto"
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>{c.phone}</span>
              </a>
            ) : (
              <span className="font-medium text-ink">{c.phone}</span>
            )}
          </div>
          {c.hoursLines.length > 0 && (
            <p className="mt-3.5 inline-flex items-center gap-1.5 text-sm text-muted">
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{t(locale, 'officeHours')}: {c.hoursLines.join(' · ')}</span>
            </p>
          )}
        </aside>
        )}

        {/* แถบย้อนกลับ + ปุ่มแชร์ลิงก์ */}
        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/${locale}/labs/${key}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink no-underline transition hover:border-brand hover:text-brand sm:w-auto"
          >
            <span aria-hidden="true">←</span>
            <span>{t(locale, 'backToList')}</span>
          </Link>
          <ShareLinkButton locale={locale} title={doc.title} />
        </div>
      </PageBody>
    </>
  )
}