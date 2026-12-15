import React from 'react'
import Link from 'next/link'
import { getPayloadClient, getSettings, mediaOf } from '@/lib/data'
import { dateParts, dayKey, formatDate, formatDateRange, t, toLocale, type Locale } from '@/lib/i18n'
import { LAB_ICONS, LAB_KEYS } from '@/lib/site'
import { loadUpcoming } from '@/lib/events'
import { coverUrlOf } from '@/lib/media'
import { PlateRow } from '@/components/PlateMotif'
import { HeroSlider, type Slide } from '@/components/HeroSlider'

export const dynamic = 'force-dynamic'

async function safeFind(args: Parameters<Awaited<ReturnType<typeof getPayloadClient>>['find']>[0]) {
  try {
    const payload = await getPayloadClient()
    return (await payload.find(args)).docs as any[]
  } catch {
    return []
  }
}

const Icon = ({ d }: { d: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const Chevron = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-muted"><path d="M9 6l6 6-6 6" /></svg>
)

const TILE_ICONS = {
  labs: LAB_ICONS.narcotics,
  procurement: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h6',
  news: 'M4 5h13v14H6a2 2 0 01-2-2V5zM17 9h3v8a2 2 0 01-2 2M7 9h7M7 13h7',
  contact: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = toLocale((await params).locale)
  const p = (path: string) => `/${locale}${path}`
  const settings = await getSettings(locale)
  const hero = settings?.hero || {}

  // ดึงเฉพาะข้อมูลที่แสดงจริง (ไม่ดึงทั้งคอลเลกชัน)
  const [announcements, news, projects, reports, events] = await Promise.all([
    safeFind({ collection: 'procurements', where: { and: [{ status: { equals: 'published' } }, { category: { not_equals: 'newsletter' } }] }, sort: '-publishedDate', limit: 5, locale, depth: 0 }),
    safeFind({ collection: 'projects-and-reports', where: { itemType: { equals: 'news' } }, sort: '-publishedDate', limit: 3, locale, depth: 1 }),
    safeFind({ collection: 'projects-and-reports', where: { itemType: { equals: 'project' } }, sort: '-createdAt', limit: 6, locale, depth: 0 }),
    safeFind({ collection: 'projects-and-reports', where: { itemType: { equals: 'annual_report' } }, sort: '-tag', limit: 3, locale, depth: 1 }),
    getPayloadClient().then((pl) => loadUpcoming(pl, locale, 3)).catch(() => [] as any[]),
  ])

  const slides: Slide[] = (Array.isArray(hero.slides) ? hero.slides : [])
    .map((sl: any) => {
      const m = mediaOf(sl.image)
      if (!m?.url || !m.mimeType?.startsWith('image/')) return null
      return { src: m.url, alt: sl.alt || m.alt || '', caption: sl.caption || undefined, href: sl.linkUrl || undefined } as Slide
    })
    .filter(Boolean) as Slide[]
  const slideInterval = parseInt(String(hero.slideInterval ?? '6'), 10) || 0

  const tiles = [
    { href: p('/labs/infectious'), title: t(locale, 'tileLabs'), sub: t(locale, 'tileLabsSub'), icon: TILE_ICONS.labs, primary: true },
    { href: p('/procurement'), title: t(locale, 'procurement'), sub: t(locale, 'tileProcSub'), icon: TILE_ICONS.procurement },
    { href: p('/news'), title: t(locale, 'news'), sub: t(locale, 'tileNewsSub'), icon: TILE_ICONS.news },
    { href: p('/contact'), title: t(locale, 'tileContact'), sub: t(locale, 'tileContactSub'), icon: TILE_ICONS.contact },
  ]
  const [featured, ...otherNews] = news
  const coverOf = (n: any) => coverUrlOf(n)

  return (
    <>
      {/* ───── สไลด์ภาพประชาสัมพันธ์ (แสดงเมื่อมีภาพในหลังบ้าน) ───── */}
      {slides.length > 0 && (
        <section className="on-dark bg-dark pt-6 text-dark-fg">
          <div className="container-site">
            <HeroSlider slides={slides} intervalSec={slideInterval} locale={locale} />
          </div>
        </section>
      )}

      {/* ───── Hero: หัวข้อ + ทางลัด 4 งานที่พบบ่อย + ประกาศล่าสุด (มือถือ: หัวข้อ → ทางลัด → ประกาศ) ───── */}
      <section className="on-dark relative isolate overflow-hidden bg-dark text-dark-fg" aria-labelledby="hero-title">
        <div className="container-site grid items-center gap-x-12 gap-y-8 pb-14 pt-10 sm:pb-16 sm:pt-14 lg:grid-cols-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="text-base font-medium text-accent sm:text-[1.0625rem]">{hero.eyebrow || t(locale, 'heroEyebrow')}</p>
            <h1 id="hero-title" className="mt-3 text-[1.875rem] font-bold leading-snug text-dark-fg sm:text-4xl lg:text-[2.6rem]">{hero.headline || t(locale, 'heroTitle')}</h1>
            <p className="mt-4 max-w-xl text-[1.0625rem] text-dark-muted sm:text-lg">{hero.subheadline || t(locale, 'heroSub')}</p>

            <nav aria-label={t(locale, 'quickAccess')} className="mt-8">
              <ul className="grid gap-3 sm:grid-cols-2">
                {tiles.map((x) => (
                  <li key={x.href}>
                    <Link
                      href={x.href}
                      className={`group flex h-full items-start gap-3.5 rounded-xl border-2 p-4 no-underline transition-colors ${
                        x.primary ? 'border-accent bg-accent text-accent-fg hover:brightness-95' : 'border-line bg-surface text-ink hover:border-accent'
                      }`}
                    >
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${x.primary ? 'bg-dark text-dark-fg' : 'bg-tint text-brand'}`}>
                        <Icon d={x.icon} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-heading text-[1.0625rem] font-bold leading-snug">{x.title}</span>
                        <span className={`mt-0.5 block text-[0.9375rem] leading-snug ${x.primary ? 'text-accent-fg' : 'text-muted'}`}>{x.sub}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="lg:col-span-5">
            {(
              <section aria-labelledby="latest-title" className="rounded-xl border border-white/25 bg-white/[0.06] p-5 sm:p-6">
                <h2 id="latest-title" className="font-heading text-xl font-bold text-dark-fg">{t(locale, 'latestAnnouncements')}</h2>
                {announcements.length === 0 ? (
                  <p className="mt-3 text-dark-muted">{t(locale, 'noItems')}</p>
                ) : (
                  <ul className="mt-2 divide-y divide-white/15">
                    {announcements.slice(0, 4).map((a) => (
                      <li key={a.id}>
                        <Link href={`${p('/procurement')}?cat=${a.category}`} className="block py-3 text-dark-fg no-underline hover:underline">
                          <span className="block text-[0.9375rem] text-dark-muted">
                            <time dateTime={a.publishedDate}>{formatDate(a.publishedDate, locale, 'short')}</time> · {t(locale, `cat${a.category}`)}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block font-medium">{a.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link href={p('/procurement')} className="link-more mt-1 !text-accent">{t(locale, 'seeAll')} <span aria-hidden="true">→</span></Link>
              </section>
            )}
          </div>
        </div>
        <PlateRow className="absolute inset-x-0 bottom-0 -z-10 h-7 w-full translate-y-1/2" />
      </section>

      {/* ───── บริการตรวจ: รายการเดียวสแกนง่าย แทนการ์ด 5 ใบ ───── */}
      <section className="section" aria-labelledby="services-title">
        <div className="container-site grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 id="services-title" className="section-title">{t(locale, 'servicesTitle')}</h2>
            <p className="section-sub">{t(locale, 'servicesSub')}</p>
          </div>
          <ul className="rows lg:col-span-8">
            {LAB_KEYS.map((k) => (
              <li key={k}>
                <Link href={p(`/labs/${k}`)} className="row-link !items-center">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-tint text-brand"><Icon d={LAB_ICONS[k]} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="row-title block font-heading text-lg font-bold leading-snug">{t(locale, `lab${k}`)}</span>
                    <span className="mt-0.5 block text-[1rem] text-muted">{t(locale, `labdesc${k}`)}</span>
                  </span>
                  <Chevron />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── ข่าวประชาสัมพันธ์: ข่าวเด่น 1 + ข่าวรอง ───── */}
      <section className="section bg-tint" aria-labelledby="news-title">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-x-4">
            <h2 id="news-title" className="section-title">{t(locale, 'newsTitle')}</h2>
            <Link href={p('/news')} className="link-more">{t(locale, 'seeAll')} <span aria-hidden="true">→</span></Link>
          </div>
          {!featured ? (
            <p className="mt-6 text-muted">{t(locale, 'noItems')}</p>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              <Link href={p(`/news/${featured.id}`)} className="group block text-ink no-underline lg:col-span-7">
                <span className="block aspect-[16/9] overflow-hidden rounded-xl bg-line">
                  {coverOf(featured) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverOf(featured)!} alt="" className="h-full w-full object-cover" />
                  )}
                </span>
                <time dateTime={featured.publishedDate || featured.createdAt} className="mt-4 block text-[0.9375rem] text-muted">{featured.eventDate ? formatDateRange(featured.eventDate, featured.eventEndDate, locale) : formatDate(featured.publishedDate || featured.createdAt, locale)}</time>
                <span className="mt-1 block font-heading text-xl font-bold leading-snug group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4 sm:text-2xl">{featured.title}</span>
                {featured.summary && <span className="mt-2 line-clamp-3 block text-[1.0625rem] text-muted">{featured.summary}</span>}
              </Link>
              {otherNews.length > 0 && (
                <ul className="rows self-start lg:col-span-5">
                  {otherNews.map((n) => (
                    <li key={n.id}>
                      <Link href={p(`/news/${n.id}`)} className="row-link">
                        <span className="block h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-line">
                          {coverOf(n) && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={coverOf(n)!} alt="" loading="lazy" className="h-full w-full object-cover" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <time dateTime={n.publishedDate || n.createdAt} className="block text-[0.9375rem] text-muted">{n.eventDate ? formatDateRange(n.eventDate, n.eventEndDate, locale) : formatDate(n.publishedDate || n.createdAt, locale, 'short')}</time>
                          <span className="row-title line-clamp-3 block font-heading font-bold leading-snug">{n.title}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ───── รายงานประจำปี + โครงการเด่น ───── */}
      {(reports.length > 0 || projects.length > 0) && (
        <section className="section" aria-labelledby="reports-title">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-x-4">
              <h2 id="reports-title" className="section-title">{t(locale, 'reportsTitle')}</h2>
              <Link href={p('/reports')} className="link-more">{t(locale, 'seeAll')} <span aria-hidden="true">→</span></Link>
            </div>
            {reports.length > 0 && (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {reports.map((r) => (
                  <li key={r.id}>
                    <Link href={p(`/reports/${r.id}`)} className="card card-link flex h-full gap-4 !p-4">
                      <span className="block h-28 w-20 shrink-0 overflow-hidden rounded-md bg-line">
                        {coverOf(r) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={coverOf(r)!} alt="" loading="lazy" className="h-full w-full object-cover" />
                        )}
                      </span>
                      <span className="flex min-w-0 flex-col items-start">
                        <span className="badge badge-accent">{t(locale, 'annualReport')} {r.tag}</span>
                        <span className="card-title mt-2 font-heading font-bold leading-snug">{r.title}</span>
                        <span className="mt-auto pt-2 font-heading font-medium text-brand">{t(locale, 'open')} <span aria-hidden="true">→</span></span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {projects.length > 0 && (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((pr) => {
                  const ext = /^https?:\/\//i.test(pr.externalUrl || '')
                  const content = (
                    <>
                      <span className="badge self-start">{pr.tag}</span>
                      <span className="card-title mt-2 font-heading font-bold leading-snug">{pr.title}{ext && <span aria-hidden="true"> ↗</span>}</span>
                      <span className="mt-1 line-clamp-2 text-[1rem] text-muted">{pr.summary}</span>
                    </>
                  )
                  return (
                    <li key={pr.id}>
                      {ext ? (
                        <a href={pr.externalUrl} target="_blank" rel="noopener noreferrer" className="card card-link flex h-full flex-col !p-4">
                          {content}<span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                        </a>
                      ) : (
                        <Link href={p(`/reports/${pr.id}`)} className="card card-link flex h-full flex-col !p-4">{content}</Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* ───── กิจกรรมที่กำลังมาถึง ───── */}
      <section className="section bg-tint" aria-labelledby="events-title">
        <div className="container-site grid gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <h2 id="events-title" className="section-title">{t(locale, 'eventsTitle')}</h2>
            <Link href={p('/calendar')} className="link-more mt-1">{t(locale, 'calendar')} <span aria-hidden="true">→</span></Link>
          </div>
          <div className="lg:col-span-8">
            {events.length === 0 ? (
              <p className="text-muted">{t(locale, 'noUpcoming')}</p>
            ) : (
              <ul className="rows">
                {events.map((e) => {
                  const l = dateParts(e.start, locale)
                  const holiday = e.type === 'public_holiday'
                  return (
                    <li key={e.key} className="flex items-center gap-4 px-1 py-4 sm:px-3">
                      <time dateTime={e.start} className="date-leaf" aria-label={formatDateRange(e.start, e.end, locale)}>
                        <span className="font-heading text-2xl font-bold leading-none text-brand" aria-hidden="true">{l.day}</span>
                        <span className="mt-1 text-[0.9375rem] leading-none text-muted" aria-hidden="true">{l.month}</span>
                      </time>
                      <p className="min-w-0 flex-1 font-medium">
                        {e.type === 'news' ? <Link href={p(`/news/${e.newsId}`)} className="text-ink underline-offset-4 hover:underline">{e.title}</Link> : e.title}
                        {e.end && dayKey(e.end) > dayKey(e.start) && <span className="block text-[0.9375rem] font-normal text-muted">{formatDateRange(e.start, e.end, locale)}</span>}
                      </p>
                      <span className={`badge shrink-0 ${holiday ? '!bg-danger-soft !text-danger' : ''}`}>{holiday ? t(locale, 'holiday') : e.type === 'news' ? t(locale, 'newsEvent') : t(locale, 'instEvent')}</span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
