import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { ABOUT_KEY, ABOUT_SECTIONS } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Rich } from '@/components/Rich'
import { ContentBlocks } from '@/components/ContentBlocks'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; section: string }> }): Promise<Metadata> {
  const { locale, section } = await params
  return ABOUT_KEY[section] ? { title: t(toLocale(locale), ABOUT_KEY[section]) } : {}
}

const DEFAULT_VISION = {
  th: 'เป็นหน่วยงานชั้นนำด้านการวิจัยวิทยาศาสตร์การแพทย์ทหาร ในระดับอาเซียน',
  en: 'A leading military medical science research institution in ASEAN.',
}

export default async function AboutSubPage({ params }: { params: Promise<{ locale: string; section: string }> }) {
  const { locale: l, section } = await params
  const locale = toLocale(l)
  if (!ABOUT_KEY[section]) notFound()

  const payload = await getPayloadClient()
  const about: any = await payload.findGlobal({ slug: 'about-pages', locale, depth: 1 }).catch(() => ({}))
  const g = (key: string) => about?.[key] || {}
  const mediaBlock = (grp: any, title: string) => {
    const m = mediaOf(grp?.mediaAttachment?.uploadedMedia)
    return <SafeVideoEmbed uploadedFileUrl={m?.url} mimeType={m?.mimeType} alt={m?.alt} videoUrl={grp?.mediaAttachment?.externalVideoUrl} title={title} locale={locale} />
  }
  const title = t(locale, ABOUT_KEY[section])
  const empty = <p className="text-muted">{t(locale, 'noItems')}</p>

  // บล็อกที่เจ้าหน้าที่จัดลำดับไว้ใน CMS มาก่อน; ถ้าไม่มีจึงใช้ฟิลด์รูปแบบเดิม
  const groupKey = section === 'vision' ? 'visionMission' : section === 'culture' ? 'cultureMotto' : section
  const blocks: any[] = Array.isArray(g(groupKey).contentBlocks) ? g(groupKey).contentBlocks : []

  let body: React.ReactNode = empty
  if (blocks.length > 0) {
    body = <ContentBlocks blocks={blocks} locale={locale} title={title} />
  } else if (section === 'history') {
    const h = g('history')
    const timeline: any[] = Array.isArray(h.timeline) ? h.timeline : []
    body = (
      <div className="space-y-8">
        {h.summary && (
          <div className="rounded-2xl border border-line bg-tint/60 p-5 sm:p-6">
            <p className="max-w-[46rem] whitespace-pre-line text-base leading-[1.85] text-ink sm:text-lg">{h.summary}</p>
          </div>
        )}
        {mediaBlock(h, title)}
        {timeline.length > 0 && (
          <section aria-labelledby="timeline">
            <h2 id="timeline" className="font-heading text-xl font-bold text-ink sm:text-2xl">{t(locale, 'labTimeline')}</h2>
            <ol className="mt-5 space-y-4 border-l-2 border-accent/70 pl-5 sm:pl-7">
              {timeline.map((it, i) => (
                <li key={it.id || i} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1.68rem] top-5 h-3.5 w-3.5 rounded-full border-2 border-surface bg-accent shadow-sm sm:-left-[2.18rem]"
                  />
                  <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-brand/30 sm:p-5">
                    {it.yearTitle && (
                      <span className="inline-block rounded-full bg-brand/10 px-3 py-1 font-heading text-sm font-bold text-brand">
                        {it.yearTitle}
                      </span>
                    )}
                    <p className="mt-2.5 max-w-[44rem] whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">{it.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
        {h.content && <div><Rich data={h.content} /></div>}
        {!h.summary && timeline.length === 0 && !h.content && empty}
      </div>
    )
  } else if (section === 'structure') {
    const s = g('structure')
    const pdf = mediaOf(s.pdfDocument)
    body = (
      <div className="space-y-6">
        {s.description && (
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
            <p className="max-w-[46rem] whitespace-pre-line text-base leading-[1.85] text-ink sm:text-lg">{s.description}</p>
          </div>
        )}
        {mediaBlock(s, title)}
        <PdfDocumentViewer title={title} pdfDownloadUrl={pdf?.url} pageImageUrls={undefined} fileSize={pdf?.filesize} locale={locale} />
        {!s.description && !s.mediaAttachment?.uploadedMedia && !pdf && empty}
      </div>
    )
  } else if (section === 'vision') {
    const v = g('visionMission')
    const missions: any[] = Array.isArray(v.missions) ? v.missions : []
    body = (
      <div className="space-y-8">
        <div className="relative overflow-hidden rounded-2xl border border-accent/30 bg-dark p-6 text-dark-fg shadow-md sm:p-8 lg:p-10 on-dark">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-accent" />
          <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-accent sm:text-base">{t(locale, 'vision')}</h2>
          <p className="mt-3 font-heading text-lg font-medium leading-relaxed sm:text-2xl sm:leading-snug">{v.vision || DEFAULT_VISION[locale]}</p>
        </div>
        {missions.length > 0 && (
          <section aria-labelledby="missions">
            <h2 id="missions" className="font-heading text-xl font-bold text-ink sm:text-2xl">{t(locale, 'missions')}</h2>
            <ol className="mt-4 grid gap-4 md:grid-cols-2">
              {missions.map((m, i) => (
                <li key={m.id || i} className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:border-brand/30">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-base font-bold text-accent-fg shadow-sm">
                    {i + 1}
                  </span>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">{m.itemText}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
        {v.missionAndStrategy && <div><Rich data={v.missionAndStrategy} /></div>}
      </div>
    )
  } else if (section === 'culture') {
    const c = g('cultureMotto')
    body = (
      <div className="space-y-6">
        {c.motto && (
          <blockquote className="rounded-2xl border border-brand/20 border-l-4 border-l-brand bg-tint/70 p-6 shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              {locale === 'th' ? 'ค่านิยมและคำขวัญ' : 'Culture & Motto'}
            </p>
            <p className="mt-2 font-heading text-xl font-bold leading-snug text-brand sm:text-2xl lg:text-3xl">{c.motto}</p>
          </blockquote>
        )}
        {c.detailText && (
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
            <p className="max-w-[46rem] whitespace-pre-line text-base leading-[1.85] text-ink sm:text-lg">{c.detailText}</p>
          </div>
        )}
        {mediaBlock(c, title)}
        {c.description && <div><Rich data={c.description} /></div>}
        {!c.motto && !c.detailText && !c.description && !c.mediaAttachment?.uploadedMedia && empty}
      </div>
    )
  }
  const idx = ABOUT_SECTIONS.indexOf(section as (typeof ABOUT_SECTIONS)[number])
  const prevSec = idx > 0 ? ABOUT_SECTIONS[idx - 1] : null
  const nextSec = idx >= 0 && idx < ABOUT_SECTIONS.length - 1 ? ABOUT_SECTIONS[idx + 1] : null

  return (
    <>
      <PageHeader locale={locale} title={title} crumbs={[{ label: t(locale, 'about') }, { label: title }]} />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <aside className="min-w-0 lg:col-span-3">
            <nav
              aria-label={t(locale, 'about')}
              className="lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:p-3 lg:shadow-sm"
            >
              <p className="hidden px-3 pb-2 text-xs font-bold uppercase tracking-wider text-muted lg:block">
                {t(locale, 'about')}
              </p>
              <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                {ABOUT_SECTIONS.map((s) => (
                  <li key={s} className="shrink-0">
                    <Link
                      href={`/${locale}/about/${s}`}
                      aria-current={s === section ? 'page' : undefined}
                      className="inline-flex min-h-[44px] items-center justify-between whitespace-nowrap rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink no-underline transition hover:border-brand/40 hover:bg-tint hover:text-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand-fg lg:flex lg:w-full lg:whitespace-normal lg:border-transparent lg:bg-transparent lg:px-3.5"
                    >
                      <span>{t(locale, ABOUT_KEY[s])}</span>
                      <span aria-hidden="true" className="hidden text-xs opacity-70 lg:inline">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0 lg:col-span-9">
            {body}

            {(prevSec || nextSec) && (
              <nav
                aria-label={locale === 'th' ? 'เปลี่ยนหมวดเกี่ยวกับเรา' : 'About section navigation'}
                className="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
              >
                {prevSec ? (
                  <Link
                    href={`/${locale}/about/${prevSec}`}
                    className="group flex min-h-[56px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3 text-left no-underline transition hover:border-brand hover:shadow-sm"
                  >
                    <span className="text-xs font-medium text-muted">
                      ← {locale === 'th' ? 'หมวดก่อนหน้า' : 'Previous'}
                    </span>
                    <span className="mt-0.5 font-heading text-sm font-bold text-ink group-hover:text-brand sm:text-base">
                      {t(locale, ABOUT_KEY[prevSec])}
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextSec && (
                  <Link
                    href={`/${locale}/about/${nextSec}`}
                    className="group flex min-h-[56px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3 text-right no-underline transition hover:border-brand hover:shadow-sm"
                  >
                    <span className="text-xs font-medium text-muted">
                      {locale === 'th' ? 'หมวดถัดไป' : 'Next'} →
                    </span>
                    <span className="mt-0.5 font-heading text-sm font-bold text-ink group-hover:text-brand sm:text-base">
                      {t(locale, ABOUT_KEY[nextSec])}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </PageBody>
    </>
  )
}