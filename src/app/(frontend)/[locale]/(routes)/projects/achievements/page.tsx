import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatDate, t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

const ACH_TABS = [
  { key: 'all', th: 'ทั้งหมด', en: 'All' },
  { key: 'research', th: 'ผลงานวิจัย', en: 'Research' },
  { key: 'innovation', th: 'นวัตกรรม', en: 'Innovation' },
  { key: 'award', th: 'รางวัลเกียรติยศ', en: 'Awards' },
  { key: 'article', th: 'บทความและผลงานวิจัยล่าสุด', en: 'Latest Articles' },
] as const

const CAT_LABEL: Record<string, { th: string; en: string }> = {
  research: { th: 'ผลงานวิจัย', en: 'Research' },
  innovation: { th: 'นวัตกรรม', en: 'Innovation' },
  award: { th: 'รางวัลเกียรติยศ', en: 'Awards' },
  article: { th: 'บทความล่าสุด', en: 'Latest Article' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  return { title: locale === 'th' ? 'ผลงานและรางวัล' : 'Achievements & Awards' }
}

export default async function AchievementsIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ tab?: string }>
}) {
  const locale = toLocale((await params).locale)
  const sp = await searchParams
  const activeTab = ACH_TABS.some((x) => x.key === sp?.tab) ? String(sp.tab) : 'all'

  const payload = await getPayloadClient()
  let docs: any[] = []
  try {
    const where: any =
      activeTab === 'all'
        ? { published: { equals: true } }
        : { and: [{ published: { equals: true } }, { category: { equals: activeTab } }] }
    const res = await payload.find({
      collection: 'achievements' as any,
      where,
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
  const pageTitle = locale === 'th' ? 'ผลงานและรางวัล' : 'Achievements & Awards'
  const pageLead =
    locale === 'th'
      ? 'รวมผลงานวิจัย นวัตกรรม รางวัลเกียรติยศ บทความวิชาการ และรายงานประจำปีของสถาบัน'
      : 'Research outputs, innovations, honors, academic articles, and annual reports from AFRIMS'

  return (
    <>
      <PageHeader
        locale={locale}
        title={pageTitle}
        lead={pageLead}
        crumbs={[
          { label: projectsLabel, href: `/${locale}/projects` },
          { label: pageTitle },
        ]}
      />
      <PageBody>
        {/* แถบหมวดย่อย 5 หมวด (4 หมวดในหน้านี้ + ลิงก์ตรงไปรายงานประจำปี) */}
        <nav aria-label={pageTitle} className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {ACH_TABS.map((tab) => {
              const isCurrent = tab.key === activeTab
              const href = tab.key === 'all' ? `/${locale}/projects/achievements` : `/${locale}/projects/achievements?tab=${tab.key}`
              return (
                <Link
                  key={tab.key}
                  href={href}
                  className={`inline-flex min-h-[44px] items-center rounded-xl border px-4 py-2 text-sm font-semibold no-underline transition ${
                    isCurrent
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
                  }`}
                >
                  {locale === 'th' ? tab.th : tab.en}
                </Link>
              )
            })}
            <Link
              href={`/${locale}/reports`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-400/15 px-4 py-2 text-sm font-semibold text-ink no-underline transition hover:bg-amber-400 hover:text-slate-950"
            >
              <span>{t(locale, 'annualReport')}</span>
              <span aria-hidden="true">→</span>
            </Link>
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
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((item: any) => {
              const img = mediaOf(item.coverImage)
              const catInfo = CAT_LABEL[item.category] || CAT_LABEL.research
              return (
                <li key={item.id}>
                  <Link
                    href={`/${locale}/projects/achievements/${item.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-tint">
                      {img?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img.url}
                          alt={img.alt || item.title || ''}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-brand/40">
                          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                            <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4z" />
                          </svg>
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-dark/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        {locale === 'th' ? catInfo.th : catInfo.en}
                      </span>
                      {item.yearOrBadge && (
                        <span className="badge badge-accent absolute right-3 top-3 shadow-sm">
                          {item.yearOrBadge}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      {item.publishedDate && (
                        <time className="text-xs font-medium text-muted">
                          {formatDate(item.publishedDate, locale, 'short')}
                        </time>
                      )}
                      <h3 className="mt-1 line-clamp-2 font-heading text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                        {item.title}
                      </h3>
                      {item.summary && (
                        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                          {item.summary}
                        </p>
                      )}
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                        <span>{locale === 'th' ? 'อ่านรายละเอียด' : 'Read more'}</span>
                        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}