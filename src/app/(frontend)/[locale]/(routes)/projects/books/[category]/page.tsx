import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { PdfFirstPageCover } from '@/components/portal/PdfFirstPageCover'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

export const dynamic = 'force-dynamic'

const BOOK_CATS: Record<string, { th: string; en: string; descTh: string; descEn: string }> = {
  'medical-report': {
    th: 'Medical Scientific Report',
    en: 'Medical Scientific Report',
    descTh: 'คลังรายงานและเอกสารวิชาการวิทยาศาสตร์การแพทย์ของสถาบัน (เปิดอ่านออนไลน์เต็มจอและดาวน์โหลดได้)',
    descEn: 'Medical scientific reports and academic publications from AFRIMS',
  },
  iso: {
    th: 'ISO Certification',
    en: 'ISO Certification',
    descTh: 'ใบรับรองมาตรฐานคุณภาพและมาตรฐานห้องปฏิบัติการระดับสากลของสถาบัน',
    descEn: 'International laboratory and quality management certifications',
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}): Promise<Metadata> {
  const { locale: loc, category } = await params
  const locale = toLocale(loc)
  const meta = BOOK_CATS[category]
  return { title: meta ? meta[locale] : 'Documents' }
}

export default async function ProjectBooksPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}) {
  const { locale: loc, category } = await params
  const locale = toLocale(loc)
  const meta = BOOK_CATS[category]
  if (!meta) notFound()

  const payload = await getPayloadClient()
  let docs: any[] = []
  try {
    const res = await payload.find({
      collection: 'project-books' as any,
      where: {
        and: [
          { category: { equals: category } },
          { published: { equals: true } },
        ],
      },
      sort: 'orderNumber',
      limit: 100,
      locale,
      fallbackLocale: locale === 'th' ? 'en' : 'th',
      depth: 1,
    })
    docs = res.docs as any[]
  } catch {
    docs = []
  }

  const projectsLabel = locale === 'th' ? 'โครงการเด่น' : 'Our Projects'
  const readLabel = locale === 'th' ? 'เปิดอ่าน' : 'Read'

  return (
    <>
      <PageHeader
        locale={locale}
        title={meta[locale]}
        lead={locale === 'th' ? meta.descTh : meta.descEn}
        crumbs={[
          { label: projectsLabel, href: `/${locale}/projects` },
          { label: meta[locale] },
        ]}
      />
      <PageBody>
        {/* แถบสลับหมวดชั้นหนังสือ */}
        <nav aria-label={projectsLabel} className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {Object.entries(BOOK_CATS).map(([slug, info]) => {
              const active = slug === category
              return (
                <Link
                  key={slug}
                  href={`/${locale}/projects/books/${slug}`}
                  className={`inline-flex min-h-[44px] items-center rounded-xl border px-4 py-2 text-sm font-semibold no-underline transition ${
                    active
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
                  }`}
                >
                  {info[locale]}
                </Link>
              )
            })}
          </div>
          <span className="inline-flex items-center rounded-full bg-tint px-3 py-1 text-xs font-semibold text-muted">
            {docs.length} {locale === 'th' ? 'รายการ' : 'items'}
          </span>
        </nav>

        {docs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-medium text-muted">{t(locale, 'noItems')}</p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {docs.map((item: any) => {
              const cover = mediaOf(item.coverImage)
              const pdf = mediaOf(item.pdfDocument)
              const size = formatBytes(pdf?.filesize)

              const coverInner = (
                <>
                  {cover?.mimeType?.startsWith('image/') && cover.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover.url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : pdf?.url ? (
                    <PdfFirstPageCover pdfUrl={pdf.url} alt={item.title} />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-muted">
                      <span className="text-xs font-semibold">{item.yearOrBadge || 'PDF'}</span>
                    </div>
                  )}
                  {item.yearOrBadge && (
                    <span className="badge badge-accent absolute left-2.5 top-2.5 shadow-sm">
                      {item.yearOrBadge}
                    </span>
                  )}
                </>
              )

              return (
                <li
                  key={item.id}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
                >
                  {pdf?.url ? (
                    <InteractivePdfTrigger
                      pdfUrl={pdf.url}
                      title={item.title}
                      locale={locale}
                      ariaLabel={`${readLabel} ${item.title}`}
                      className="relative block aspect-[3/4] w-full cursor-pointer overflow-hidden bg-tint text-left"
                    >
                      {coverInner}
                    </InteractivePdfTrigger>
                  ) : (
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-tint">
                      {coverInner}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <h3 className="line-clamp-2 font-heading text-sm font-bold leading-snug text-ink sm:text-base">
                      {item.title}
                    </h3>
                    {size && <p className="mt-1 text-xs text-muted">PDF · {size}</p>}

                    {pdf?.url && (
                      <div className="mt-auto flex flex-col gap-2 pt-3.5 sm:flex-row">
                        <InteractivePdfTrigger
                          pdfUrl={pdf.url}
                          title={item.title}
                          locale={locale}
                          ariaLabel={`${readLabel} ${item.title}`}
                          className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-3 text-xs font-bold text-slate-950 shadow-sm transition hover:brightness-105 sm:text-sm"
                        >
                          <span>{readLabel}</span>
                        </InteractivePdfTrigger>
                        <a
                          href={pdf.url}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t(locale, 'download')} PDF ${item.title}`}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-brand px-3 text-xs font-semibold text-white no-underline shadow-sm transition hover:brightness-110 sm:text-sm"
                        >
                          <span>{t(locale, 'download')}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}