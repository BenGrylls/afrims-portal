import React from 'react'
import Link from 'next/link'
import { PdfFirstPageCover } from '@/components/portal/PdfFirstPageCover'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'
import { getHomeSettings, getPayloadClient, getSettings, mediaOf } from '@/lib/data'
import { dateParts, dayKey, formatDate, formatDateRange, t, toLocale, type Locale } from '@/lib/i18n'
import { LAB_ICONS, LAB_KEYS } from '@/lib/site'
import { loadUpcoming } from '@/lib/events'
import { coverUrlOf } from '@/lib/media'
import { PlateRow } from '@/components/PlateMotif'
import { HeroSlider, type Slide } from '@/components/HeroSlider'

export const dynamic = 'force-dynamic'

function parseYoutubeEmbedUrl(raw?: string | null): string | null {
  if (!raw || !raw.trim()) return null
  try {
    const u = new URL(raw.trim())
    const host = u.hostname.replace(/^www\./, '').toLowerCase()
    let id = ''
    if (host === 'youtu.be') {
      id = u.pathname.replace(/^\//, '').split('/')[0] || ''
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (u.pathname.startsWith('/embed/')) id = u.pathname.split('/embed/')[1]?.split('/')[0] || ''
      else if (u.pathname.startsWith('/shorts/')) id = u.pathname.split('/shorts/')[1]?.split('/')[0] || ''
      else id = u.searchParams.get('v') || ''
    }
    return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null
  } catch {
    return null
  }
}

function parseBulletLines(raw?: string | null): { intro: string[]; bullets: string[] } {
  const text = (raw || '').trim()
  if (!text) return { intro: [], bullets: [] }
  const normalized = text.includes('\n') ? text : text.replace(/\s+-\s+/g, '\n- ')
  const lines = normalized.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const intro: string[] = []
  const bullets: string[] = []
  for (const line of lines) {
    if (/^[-•*]\s+/.test(line)) bullets.push(line.replace(/^[-•*]\s+/, '').trim())
    else intro.push(line)
  }
  return { intro, bullets }
}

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

const PROJECT_ICONS: Record<string, string> = {
  graduation: 'M22 10L12 5 2 10l10 5 10-5zM6 12.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15M15 6v15',
  book: 'M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z',
  award: 'M12 15a6 6 0 100-12 6 6 0 000 12zM8.21 13.89L7 23l5-3 5 3-1.21-9.12',
  folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z',
  globe: 'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3',
  flask: 'M9 3h6M10 3v5.4L5.2 16.8A2 2 0 006.9 20h10.2a2 2 0 001.7-3.2L14 8.4V3',
}

const TILE_ICONS = {
  labs: LAB_ICONS.narcotics,
  procurement: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h6',
  news: 'M4 5h13v14H6a2 2 0 01-2-2V5zM17 9h3v8a2 2 0 01-2 2M7 9h7M7 13h7',
  contact: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = toLocale((await params).locale)
  const p = (path: string) => `/${locale}${path}`
  const [settings, homeSettings] = await Promise.all([
    getSettings(locale),
    getHomeSettings(locale),
  ])
  const homeSections: any[] = Array.isArray(homeSettings?.sections) ? homeSettings.sections : []
  const sliderBlock = homeSections.find((b) => b?.blockType === 'slider')
  const introBlock = homeSections.find((b) => b?.blockType === 'intro')

  const legacyHero = settings?.hero || {}
  const hero = {
    ...legacyHero,
    slideInterval: sliderBlock?.slideInterval ?? legacyHero.slideInterval ?? '6',
    slides: Array.isArray(sliderBlock?.slides) && sliderBlock.slides.length > 0 ? sliderBlock.slides : legacyHero.slides,
  }

  const legacyIntro = (settings as any)?.homeIntro || {}
  const homeIntro = {
    enabled: introBlock ? introBlock.enabled !== false : legacyIntro.enabled !== false,
    heading: introBlock?.heading || legacyIntro.heading,
    introText: introBlock?.introText || legacyIntro.introText,
    youtubeUrl: introBlock?.youtubeUrl || legacyIntro.youtubeUrl,
    moreLinkUrl: introBlock?.moreLinkUrl || legacyIntro.moreLinkUrl || '/about/history',
  }
  const introParsed = parseBulletLines(homeIntro.introText)
  const introEmbedUrl = parseYoutubeEmbedUrl(homeIntro.youtubeUrl)
  const showHomeIntro = homeIntro.enabled !== false && (introParsed.intro.length > 0 || introParsed.bullets.length > 0 || Boolean(introEmbedUrl))
  const rawMoreUrl = typeof homeIntro.moreLinkUrl === 'string' && homeIntro.moreLinkUrl.trim() ? homeIntro.moreLinkUrl.trim() : '/about/history'
  const introMoreHref = /^https?:\/\//i.test(rawMoreUrl)
    ? rawMoreUrl
    : /^\/(th|en)(\/|$)/.test(rawMoreUrl)
      ? rawMoreUrl
      : p(rawMoreUrl.startsWith('/') ? rawMoreUrl : `/${rawMoreUrl}`)

  // ดึงเฉพาะข้อมูลที่แสดงจริง (ไม่ดึงทั้งคอลเลกชัน)
  const [announcements, newsRaw, projects, reports, events] = await Promise.all([
    safeFind({ collection: 'procurements', where: { status: { equals: 'published' } }, sort: '-publishedDate', limit: 5, locale, depth: 0 }),
    safeFind({ collection: 'news' as any, sort: '-publishedDate', limit: 12, locale, depth: 1 }),
    safeFind({ collection: 'projects' as any, where: { published: { equals: true } }, sort: 'orderNumber', limit: 12, locale, depth: 1 }),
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
  const news = [...newsRaw]
    .sort((a, b) => {
      const da = new Date(a.eventDate || a.publishedDate || a.createdAt || 0).getTime()
      const db = new Date(b.eventDate || b.publishedDate || b.createdAt || 0).getTime()
      return db - da
    })
    .slice(0, 3)

  const [featured, ...otherNews] = news
  const coverOf = (n: any) => coverUrlOf(n)

  const DEFAULT_LAYOUT = ['slider', 'intro', 'quickAccess', 'services', 'news', 'projects', 'reports', 'events']
  const orderedKeys: string[] =
    homeSections.length > 0
      ? homeSections
          .filter((item: any) => item?.enabled !== false && typeof item?.blockType === 'string')
          .map((item: any) => item.blockType)
      : DEFAULT_LAYOUT

  const sections: Record<string, React.ReactNode> = {
    slider: (
      <>
      {/* ───── สไลด์ภาพประชาสัมพันธ์ (แสดงเมื่อมีภาพในหลังบ้าน) ───── */}
      {slides.length > 0 && (
        <section className="on-dark bg-dark pt-6 text-dark-fg">
          <div className="container-site">
            <HeroSlider slides={slides} intervalSec={slideInterval} locale={locale} />
          </div>
        </section>
      )}
      </>
    ),
    intro: (
      <>
      {/* ───── แนะนำสถาบันและวิดีโอ (พื้นขาวตามเว็บเดิม) ───── */}
      {showHomeIntro && (
        <section className="section border-b border-line bg-surface" aria-labelledby="home-intro-title">
          <div className="container-site">
            <div className={introEmbedUrl ? 'grid items-center gap-8 lg:grid-cols-12 lg:gap-12' : 'mx-auto max-w-4xl'}>
              {introEmbedUrl && (
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-line bg-dark shadow-sm">
                    <div className="relative aspect-video w-full">
                      <iframe
                        src={introEmbedUrl}
                        title={homeIntro.heading || t(locale, 'siteName')}
                        className="absolute inset-0 h-full w-full"
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className={introEmbedUrl ? 'lg:col-span-6' : ''}>
                <h1 id="home-intro-title" className="section-title">
                  {homeIntro.heading || t(locale, 'siteName')}
                </h1>
                <div className="mt-3 h-1 w-14 rounded-full bg-accent" aria-hidden="true" />

                {introParsed.intro.length > 0 && (
                  <div className="mt-5 space-y-3 text-base leading-relaxed text-muted sm:text-[1.0625rem]">
                    {introParsed.intro.map((line, i) => (
                      <p key={`ii-${i}`}>{line}</p>
                    ))}
                  </div>
                )}

                {introParsed.bullets.length > 0 && (
                  <ul className="mt-5 space-y-3 text-base leading-relaxed text-ink sm:text-[1.0625rem]">
                    {introParsed.bullets.map((item, i) => (
                      <li key={`ib-${i}`} className="flex items-start gap-3">
                        <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tint text-brand" aria-hidden="true">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-7">
                  {/^https?:\/\//i.test(introMoreHref) ? (
                    <a
                      href={introMoreHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-base font-semibold text-white no-underline transition hover:brightness-110"
                    >
                      <span>{locale === 'th' ? 'แสดงรายละเอียดเพิ่มเติม' : 'Read more'}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <Link
                      href={introMoreHref}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-base font-semibold text-white no-underline transition hover:brightness-110"
                    >
                      <span>{locale === 'th' ? 'แสดงรายละเอียดเพิ่มเติม' : 'Read more'}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      </>
    ),
    quickAccess: (
      <>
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
      </>
    ),
    services: (
      <>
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
      </>
    ),
    news: (
      <>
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
                <time dateTime={featured.eventDate || featured.publishedDate || featured.createdAt} className="mt-4 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-brand/90"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg><span>{featured.eventDate ? formatDateRange(featured.eventDate, featured.eventEndDate, locale) : formatDate(featured.publishedDate || featured.createdAt, locale)}</span></time>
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
                          <time dateTime={n.eventDate || n.publishedDate || n.createdAt} className="inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-brand/90"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg><span>{n.eventDate ? formatDateRange(n.eventDate, n.eventEndDate, locale) : formatDate(n.publishedDate || n.createdAt, locale, 'short')}</span></time>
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
      </>
    ),
    projects: (
      <>
      {projects.length > 0 && (
        <section className="section bg-surface" aria-labelledby="projects-title">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="projects-title" className="section-title">
                  {locale === 'th' ? 'โครงการเด่น' : 'Our Projects'}
                </h2>
                <p className="section-sub">
                  {locale === 'th'
                    ? 'โครงการวิจัยและพัฒนาที่สำคัญของสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร'
                    : 'Key medical research and development initiatives at AFRIMS'}
                </p>
              </div>
              <Link href={p('/projects')} className="link-more">
                {t(locale, 'seeAll')} <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((proj: any) => {
                const iconPath = PROJECT_ICONS[proj.icon || 'flask'] || PROJECT_ICONS.flask
                const isExternal = proj.linkType === 'external' && /^https?:\/\//i.test(proj.externalUrl || '')
                const internalRaw = typeof proj.internalPath === 'string' && proj.internalPath.trim() ? proj.internalPath.trim() : ''
                const href = isExternal
                  ? proj.externalUrl.trim()
                  : proj.linkType === 'internal' && internalRaw
                    ? /^\/(th|en)(\/|$)/.test(internalRaw)
                      ? internalRaw
                      : p(internalRaw.startsWith('/') ? internalRaw : `/${internalRaw}`)
                    : p(`/projects/${proj.id}`)

                const cardInner = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-dark text-accent shadow-sm transition-transform duration-200 group-hover:scale-105">
                        <Icon d={iconPath} />
                      </span>
                      {proj.tag && (
                        <span className="rounded-full bg-tint px-2.5 py-1 text-xs font-semibold text-brand">
                          {proj.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 line-clamp-2 font-heading text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                      {proj.title}
                    </h3>
                    {proj.summary && (
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                        {proj.summary}
                      </p>
                    )}
                    <span className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-brand">
                      <span>{isExternal ? (locale === 'th' ? 'เปิดระบบภายนอก' : 'Open external site') : (locale === 'th' ? 'เข้าชมข้อมูล' : 'Explore')}</span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                        {isExternal ? '↗' : '→'}
                      </span>
                    </span>
                  </>
                )

                const cardClass =
                  'group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand/50 hover:shadow-md'

                return isExternal ? (
                  <a key={proj.id} href={href} target="_blank" rel="noopener noreferrer" className={cardClass}>
                    {cardInner}
                  </a>
                ) : (
                  <Link key={proj.id} href={href} className={cardClass}>
                    {cardInner}
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}
      </>
    ),
    reports: (
      <>
      {/* ───── รายงานประจำปี ───── */}
      {reports.length > 0 && (
        <section className="section" aria-labelledby="reports-title">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-x-4">
              <h2 id="reports-title" className="section-title">{t(locale, 'reportsTitle')}</h2>
              <Link href={p('/reports')} className="link-more">{t(locale, 'seeAll')} <span aria-hidden="true">→</span></Link>
            </div>

            {reports.length > 0 && (
              <div className="mt-7">
                <div className="mb-4 flex items-center gap-2">
                  <h3 className="font-heading text-lg font-bold text-ink">
                    {locale === 'th' ? 'รายงานประจำปี' : 'Annual Reports'}
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    ANNUAL REPORT
                  </span>
                </div>

                                                <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {reports.map((r) => {
                    const pdf = mediaOf(r.pdfDocument)
                    const webPdf = mediaOf(r.webPdfDocument)
                    const viewPdfUrl = (r as any).autoWebPdfUrl || webPdf?.url || pdf?.url
                    const downloadPdfUrl = pdf?.url || webPdf?.url
                    const uploadedCover = mediaOf(r.coverImage)
                    const cover = (r as any).autoCoverUrl || ((uploadedCover?.mimeType?.startsWith('image/') && uploadedCover.url) ? uploadedCover.url : coverOf(r))
                    const readLabel = locale === 'th' ? 'เปิดอ่าน' : 'Read'
                    const downloadLabel = locale === 'th' ? 'ดาวน์โหลด PDF' : 'Download PDF'

                    const coverNode = cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]" />
                    ) : viewPdfUrl ? (
                      <PdfFirstPageCover pdfUrl={viewPdfUrl} alt={r.title} />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-brand/40" aria-hidden="true">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                      </span>
                    )

                    return (
                      <li key={r.id}>
                        <article className="card flex h-full flex-col gap-4 !p-5 transition hover:border-brand/40 hover:shadow-md">
                          <div className="flex gap-4">
                            {viewPdfUrl ? (
                              <InteractivePdfTrigger
                                pdfUrl={viewPdfUrl}
                                downloadUrl={downloadPdfUrl}
                                title={r.title}
                                locale={locale}
                                ariaLabel={`${readLabel} ${r.title}`}
                                className="block aspect-[3/4] w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line bg-tint shadow-sm sm:w-28"
                              >
                                {coverNode}
                              </InteractivePdfTrigger>
                            ) : (
                              <Link
                                href={p(`/reports/${r.id}`)}
                                className="block aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-tint shadow-sm sm:w-28"
                                aria-label={`${readLabel} ${r.title}`}
                              >
                                {coverNode}
                              </Link>
                            )}

                            <div className="flex min-w-0 flex-1 flex-col">
                              <span className="badge badge-accent self-start">{t(locale, 'annualReport')} {r.tag}</span>
                              <h4 className="mt-2 line-clamp-2 font-heading text-base font-bold leading-snug text-ink">
                                <Link href={p(`/reports/${r.id}`)} className="text-ink no-underline hover:text-brand hover:underline">
                                  {r.title}
                                </Link>
                              </h4>
                              {r.summary && (
                                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{r.summary}</p>
                              )}
                            </div>
                          </div>

                          <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-4">
                            {viewPdfUrl ? (
                              <InteractivePdfTrigger
                                pdfUrl={viewPdfUrl}
                                downloadUrl={downloadPdfUrl}
                                title={r.title}
                                locale={locale}
                                ariaLabel={`${readLabel} ${r.title}`}
                                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-3.5 py-2 text-sm font-bold text-slate-950 shadow-sm transition hover:brightness-105"
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                                </svg>
                                <span>{readLabel}</span>
                              </InteractivePdfTrigger>
                            ) : (
                              <Link
                                href={p(`/reports/${r.id}`)}
                                aria-label={`${readLabel} ${r.title}`}
                                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-3.5 py-2 text-sm font-bold text-slate-950 no-underline shadow-sm transition hover:brightness-105"
                              >
                                <span>{readLabel}</span>
                              </Link>
                            )}

                            {downloadPdfUrl && (
                              <a
                                href={downloadPdfUrl}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${downloadLabel} ${r.title}`}
                                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white no-underline shadow-sm transition hover:brightness-110"
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                                </svg>
                                <span>{downloadLabel}</span>
                              </a>
                            )}
                          </div>
                        </article>
                      </li>
                    )
                  })}
                </ul>
              </div>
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
    ),
  }

  return (
    <>
      {orderedKeys.map((key, idx) => (
        <React.Fragment key={`NEXT_PUBLIC_MEDIA_URL-`}>{sections[key] ?? null}</React.Fragment>
      ))}
    </>
  )
}
