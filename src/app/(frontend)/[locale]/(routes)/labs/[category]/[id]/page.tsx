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
  const settings = await getSettings(locale)
  const c = contactOf(settings, locale)
  const tel = telHref(c.phone)

  return (
    <>
      <PageHeader
        locale={locale}
        title={doc.title}
        lead={doc.summary}
        crumbs={[{ label: t(locale, 'labs') }, { label: t(locale, `lab${key}`), href: `/${locale}/labs/${key}` }, { label: doc.title }]}
        meta={
          <span className="flex flex-wrap items-center gap-2">
            <span className="badge">{t(locale, `labKind${kind}`)}</span>
            {doc.department && <span>{doc.department}</span>}
          </span>
        }
      />
      <PageBody narrow>
        {/* ทางลัดที่คนต้องใช้มากที่สุด: ดาวน์โหลดเอกสาร / ลิงก์ภายนอก */}
        {(pdf?.url || ext) && (
          <div className="mb-8 flex flex-wrap gap-3 rounded-xl border border-line bg-tint p-4">
            {pdf?.url && (
              <a href={pdf.url} download target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
                {t(locale, 'download')} PDF<span className="sr-only"> {doc.title} {t(locale, 'opensNewTab')}</span>
              </a>
            )}
            {ext && (
              <a href={doc.externalLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                {t(locale, 'externalLink')} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
              </a>
            )}
          </div>
        )}

        {blocks.length > 0 ? (
          <ContentBlocks blocks={blocks} locale={locale} title={doc.title} />
        ) : (
          <div className="space-y-6">
            {doc.detailsText && (
              <section>
                <h2 className="text-xl font-bold">{t(locale, 'labDetails')}</h2>
                <p className="mt-2 max-w-[46rem] whitespace-pre-line text-[1.0625rem] leading-[1.85]">{doc.detailsText}</p>
              </section>
            )}
            <Rich data={doc.content} />
            {fees.length > 0 && (
              <div className="table-wrap">
                <table className="data-table">
                  <caption className="px-4 py-3 text-left font-heading text-lg font-bold">{t(locale, 'labFee')}</caption>
                  <thead><tr><th scope="col">{t(locale, 'labTest')}</th><th scope="col" className="text-right">{t(locale, 'labFee')}</th></tr></thead>
                  <tbody>
                    {fees.map((f, i) => (<tr key={f.id || i}><td>{f.testItem}</td><td className="whitespace-nowrap text-right font-semibold">{f.price}</td></tr>))}
                  </tbody>
                </table>
              </div>
            )}
            <SafeVideoEmbed uploadedFileUrl={media?.url} mimeType={media?.mimeType} alt={media?.alt} videoUrl={doc.mediaAttachment?.externalVideoUrl} title={doc.title} locale={locale} />
          </div>
        )}

        {pdf?.url && (
          <div className="mt-8">
            <PdfDocumentViewer title={doc.title} pdfDownloadUrl={pdf.url} pageImageUrls={doc.renderedPdfPageUrls} fileSize={pdf.filesize} locale={locale} />
          </div>
        )}

        {/* ส่งตัวอย่างอย่างไร / ติดต่อ */}
        <aside className="mt-12 rounded-xl border border-line bg-tint p-5 sm:p-6" aria-labelledby="how-title">
          <h2 id="how-title" className="text-xl font-bold">{t(locale, 'labHowTitle')}</h2>
          <p className="mt-1 text-muted">{t(locale, 'labHowSub')}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {key !== 'manual' && <Link href={`/${locale}/labs/manual`} className="btn btn-primary btn-sm">{t(locale, 'labmanual')}</Link>}
            {tel ? <a href={tel} className="btn btn-outline btn-sm">{c.phone}</a> : <span className="font-medium">{c.phone}</span>}
          </div>
          <p className="mt-3 text-[0.9375rem] text-muted">{t(locale, 'officeHours')}: {c.officeHours}</p>
        </aside>

        <p className="mt-8"><Link href={`/${locale}/labs/${key}`} className="link-more"><span aria-hidden="true">←</span> {t(locale, 'backToList')}</Link></p>
      </PageBody>
    </>
  )
}
