import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, formatDate, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

export const dynamic = 'force-dynamic'

const CAT_LABEL: Record<string, { th: string; en: string }> = {
  research: { th: 'ผลงานวิจัย', en: 'Research' },
  innovation: { th: 'นวัตกรรม', en: 'Innovation' },
  award: { th: 'รางวัลเกียรติยศ', en: 'Awards' },
  article: { th: 'บทความและผลงานวิจัยล่าสุด', en: 'Latest Articles' },
}

async function loadAchievement(id: string, locale: 'th' | 'en') {
  try {
    const payload = await getPayloadClient()
    return await payload.findByID({
      collection: 'achievements' as any,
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
  const doc: any = await loadAchievement(id, locale)
  return { title: doc?.title || (locale === 'th' ? 'ผลงานและรางวัล' : 'Achievements & Awards') }
}

export default async function AchievementDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale: loc, id } = await params
  const locale = toLocale(loc)
  const doc: any = await loadAchievement(id, locale)
  if (!doc || doc.published === false) notFound()

  const projectsLabel = locale === 'th' ? 'โครงการเด่น' : 'Our Projects'
  const achLabel = locale === 'th' ? 'ผลงานและรางวัล' : 'Achievements & Awards'
  const catInfo = CAT_LABEL[doc.category] || CAT_LABEL.research
  const cover = mediaOf(doc.coverImage)
  const pdf = mediaOf(doc.pdfDocument)
  const pdfSize = formatBytes(pdf?.filesize)
  const albumImages = (Array.isArray(doc.album) ? doc.album : [])
    .map((x: any) => mediaOf(x))
    .filter((m: any) => m?.url && m?.mimeType?.startsWith('image/'))
  const hasRichContent = Boolean(doc.content && typeof doc.content === 'object' && 'root' in doc.content)

  return (
    <>
      <PageHeader
        locale={locale}
        title={doc.title}
        lead={doc.summary || undefined}
        crumbs={[
          { label: projectsLabel, href: `/${locale}/projects` },
          { label: achLabel, href: `/${locale}/projects/achievements` },
          { label: doc.title },
        ]}
      />
      <PageBody>
        <div className="mx-auto max-w-4xl">
          {/* แถบข้อมูล + ปุ่มอ่าน/ดาวน์โหลด PDF */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <span className="rounded-full bg-dark px-3 py-1 text-xs font-semibold text-white">
                {locale === 'th' ? catInfo.th : catInfo.en}
              </span>
              {doc.yearOrBadge && <span className="badge badge-accent">{doc.yearOrBadge}</span>}
              {doc.publishedDate && <time>{formatDate(doc.publishedDate, locale, 'short')}</time>}
              {pdfSize && <span>· PDF ({pdfSize})</span>}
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

              <Link
                href={`/${locale}/projects/achievements?tab=${doc.category || 'all'}`}
                className="btn btn-outline min-h-[44px] px-4 no-underline"
              >
                ← {locale === 'th' ? 'กลับหน้าผลงานและรางวัล' : 'Back to Achievements'}
              </Link>
            </div>
          </div>

          {/* ภาพปก */}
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

          {/* เนื้อหา */}
          {hasRichContent ? (
            <article className="prose prose-slate max-w-none rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
              <RichText data={doc.content} />
            </article>
          ) : doc.summary ? (
            <div className="rounded-2xl border border-line bg-surface p-6 text-base leading-relaxed text-ink shadow-sm sm:p-8">
              <p>{doc.summary}</p>
            </div>
          ) : null}

          {/* อัลบั้มภาพประกอบ */}
          {albumImages.length > 0 && (
            <section className="mt-10" aria-labelledby="album-heading">
              <h2 id="album-heading" className="section-title mb-4">
                {locale === 'th' ? 'อัลบั้มภาพประกอบ' : 'Photo Gallery'}
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {albumImages.map((img: any, idx: number) => (
                  <li key={img.id || idx}>
                    <a
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block overflow-hidden rounded-xl border border-line bg-tint shadow-sm"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.url}
                          alt={img.alt || `${doc.title} (${idx + 1})`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </PageBody>
    </>
  )
}