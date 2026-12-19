import { NewsletterEmbedViewer } from '@/components/portal/NewsletterEmbedViewer'
import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, formatDate, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

export const dynamic = 'force-dynamic'

function pubhtml5CoverOf(url?: string): string | null {
  if (!url) return null
  const m = url.match(/pubhtml5\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)/i)
  return m ? `https://online.pubhtml5.com/${m[1]}/${m[2]}/files/shot.jpg` : null
}
function pubhtml5EmbedOf(url?: string): string | null {
  if (!url) return null
  const m = url.match(/pubhtml5\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)/i)
  return m ? `https://online.pubhtml5.com/${m[1]}/${m[2]}/` : null
}

async function loadNewsletter(id: string, locale: 'th' | 'en') {
  try {
    const payload = await getPayloadClient()
    return await payload.findByID({
      collection: 'newsletters' as any,
      id,
      locale,
      depth: 1,
    })
  } catch {
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}): Promise<Metadata> {
  const { locale: loc, id } = await params
  const locale = toLocale(loc)
  const doc: any = await loadNewsletter(id, locale)
  return { title: doc?.title || (locale === 'th' ? 'จดหมายข่าว' : 'Newsletter') }
}

export default async function NewsletterDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale: loc, id } = await params
  const locale = toLocale(loc)
  const doc: any = await loadNewsletter(id, locale)
  if (!doc || doc.status !== 'published') notFound()

  const pdf = mediaOf(doc.pdfDocument || doc.pdfFile)
  const size = formatBytes(pdf?.filesize)
  const ext = /^https?:\/\//i.test(doc.externalUrl || '')
  const embedUrl = ext ? pubhtml5EmbedOf(doc.externalUrl) : null
  const cover = mediaOf(doc.coverImage)
  const coverUrl = cover?.url || (ext ? pubhtml5CoverOf(doc.externalUrl) : null)
  const listTitle = locale === 'th' ? 'สื่อประชาสัมพันธ์ / จดหมายข่าว' : 'Newsletters & Media'

  return (
    <>
      <PageHeader
        locale={locale}
        title={doc.title}
        lead={doc.summary || undefined}
        crumbs={[
          { label: t(locale, 'newsDocs') },
          { label: listTitle, href: `/${locale}/newsletter` },
          { label: doc.title },
        ]}
      />
      <PageBody>
        {/* แถบข้อมูลและปุ่มดาวน์โหลด */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            {doc.fiscalYear && (
              <span className="badge badge-accent">
                {t(locale, 'fiscalYear')} {doc.fiscalYear}
              </span>
            )}
            {doc.issueNumber && <span className="font-medium text-ink">{doc.issueNumber}</span>}
            {doc.publishedDate && (
              <time dateTime={doc.publishedDate}>{formatDate(doc.publishedDate, locale)}</time>
            )}
            {size && <span>· PDF ({size})</span>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pdf?.url && (
              <a
                href={pdf.url}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary min-h-[44px] px-4"
              >
                <span>{t(locale, 'download')} PDF</span>
              </a>
            )}
            {ext && !pdf?.url && (
              <a
                href={doc.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary min-h-[44px] px-4 no-underline"
              >
                {locale === 'th' ? 'เปิดอ่านต้นฉบับ ↗' : 'Open Original ↗'}
              </a>
            )}
            <Link
              href={`/${locale}/newsletter`}
              className="btn btn-outline min-h-[44px] px-4 no-underline"
            >
              ← {locale === 'th' ? 'กลับหน้ารวมจดหมายข่าว' : 'Back to Newsletters'}
            </Link>
          </div>
        </div>

        {/* ตัวอ่านบนเว็บของเราโดยตรง: ให้ความสำคัญกับ PDF (ไร้โฆษณา 100%) ก่อน แล้วจึงใช้ตัวฝัง PubHTML5 */}
        {pdf?.url ? (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-4">
            <PdfDocumentViewer
              title={doc.title}
              pdfDownloadUrl={pdf.url}
              pageImageUrls={[]}
              fileSize={pdf.filesize}
              locale={locale}
            />
          </div>
        ) : embedUrl ? (
          <NewsletterEmbedViewer embedUrl={embedUrl} title={doc.title} coverUrl={coverUrl} locale={locale} />
        ) : ext ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <a
              href={doc.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary min-h-[44px]"
            >
              {locale === 'th' ? 'เปิดอ่านเอกสาร ↗' : 'Open Document ↗'}
            </a>
          </div>
        ) : null}
      </PageBody>
    </>
  )
}