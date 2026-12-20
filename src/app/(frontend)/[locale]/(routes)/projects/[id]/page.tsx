import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

export const dynamic = 'force-dynamic'

async function loadProject(id: string, locale: 'th' | 'en') {
  try {
    const payload = await getPayloadClient()
    return await payload.findByID({
      collection: 'projects' as any,
      id,
      locale,
      fallbackLocale: locale === 'th' ? 'en' : 'th',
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
  const doc: any = await loadProject(id, locale)
  return { title: doc?.title || (locale === 'th' ? 'โครงการเด่น' : 'Our Projects') }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale: loc, id } = await params
  const locale = toLocale(loc)
  const doc: any = await loadProject(id, locale)
  if (!doc || doc.published === false) notFound()

  const listTitle = locale === 'th' ? 'โครงการเด่น' : 'Our Projects'
  const cover = mediaOf(doc.coverImage)
  const pdf = mediaOf(doc.pdfDocument)
  const pdfSize = formatBytes(pdf?.filesize)
  const hasExternal = /^https?:\/\//i.test(doc.externalUrl || '')
  const hasRichContent = Boolean(doc.content && typeof doc.content === 'object' && 'root' in doc.content)

  return (
    <>
      <PageHeader
        locale={locale}
        title={doc.title}
        lead={doc.summary || undefined}
        crumbs={[
          { label: listTitle, href: `/${locale}/projects` },
          { label: doc.title },
        ]}
      />
      <PageBody>
        <div className="mx-auto max-w-4xl">
          {/* แถบป้ายกำกับและปุ่มการทำงาน */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              {doc.tag && <span className="badge badge-accent">{doc.tag}</span>}
              {pdfSize && <span>PDF · {pdfSize}</span>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pdf?.url && (
                <>
                  <InteractivePdfTrigger
                    pdfUrl={pdf.url}
                    title={doc.title}
                    locale={locale}
                    ariaLabel={`${locale === 'th' ? 'เปิดอ่าน' : 'Read'} ${doc.title}`}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 text-sm font-bold text-slate-950 shadow-sm transition hover:brightness-105"
                  >
                    <span>{locale === 'th' ? 'เปิดอ่านเอกสาร PDF' : 'Read PDF'}</span>
                  </InteractivePdfTrigger>
                  <a
                    href={pdf.url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-white no-underline shadow-sm transition hover:brightness-110"
                  >
                    <span>{t(locale, 'download')} PDF</span>
                  </a>
                </>
              )}

              {hasExternal && (
                <a
                  href={doc.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-brand bg-surface px-4 text-sm font-semibold text-brand no-underline transition hover:bg-brand hover:text-white"
                >
                  <span>{locale === 'th' ? 'เปิดเว็บไซต์โครงการ ↗' : 'Visit Project Site ↗'}</span>
                </a>
              )}

              <Link
                href={`/${locale}/projects`}
                className="btn btn-outline min-h-[44px] px-4 no-underline"
              >
                ← {locale === 'th' ? 'กลับหน้ารวมโครงการ' : 'Back to Projects'}
              </Link>
            </div>
          </div>

          {/* ภาพปกโครงการ */}
          {cover?.url && (
            <div className="mb-8 overflow-hidden rounded-2xl border border-line bg-tint shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover.url}
                alt={cover.alt || doc.title || ''}
                className="max-h-[520px] w-full object-cover"
              />
            </div>
          )}

          {/* เนื้อหารายละเอียดโครงการ */}
          {hasRichContent ? (
            <article className="prose prose-slate max-w-none rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
              <RichText data={doc.content} />
            </article>
          ) : doc.summary ? (
            <div className="rounded-2xl border border-line bg-surface p-6 text-base leading-relaxed text-ink shadow-sm sm:p-8">
              <p>{doc.summary}</p>
            </div>
          ) : null}
        </div>
      </PageBody>
    </>
  )
}