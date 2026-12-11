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
      <>
        {h.summary && <p className="max-w-[46rem] whitespace-pre-line text-lg leading-[1.85]">{h.summary}</p>}
        {mediaBlock(h, title)}
        {timeline.length > 0 && (
          <section aria-labelledby="timeline" className="mt-8">
            <h2 id="timeline" className="text-2xl font-bold">{t(locale, 'labTimeline')}</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-accent pl-6">
              {timeline.map((it, i) => (
                <li key={it.id || i} className="relative">
                  <span aria-hidden="true" className="absolute -left-[1.95rem] top-2 h-3 w-3 rounded-full bg-accent" />
                  <p className="font-heading font-bold text-brand">{it.yearTitle}</p>
                  <p className="max-w-[44rem] whitespace-pre-line">{it.detail}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div className="mt-6"><Rich data={h.content} /></div>
        {!h.summary && timeline.length === 0 && !h.content && empty}
      </>
    )
  } else if (section === 'structure') {
    const s = g('structure')
    const pdf = mediaOf(s.pdfDocument)
    body = (
      <>
        {s.description && <p className="max-w-[46rem] whitespace-pre-line text-lg leading-[1.85]">{s.description}</p>}
        {mediaBlock(s, title)}
        <PdfDocumentViewer title={title} pdfDownloadUrl={pdf?.url} pageImageUrls={undefined} fileSize={pdf?.filesize} locale={locale} />
        {!s.description && !s.mediaAttachment?.uploadedMedia && !pdf && empty}
      </>
    )
  } else if (section === 'vision') {
    const v = g('visionMission')
    const missions: any[] = Array.isArray(v.missions) ? v.missions : []
    body = (
      <>
        <div className="rounded-2xl bg-dark p-6 text-dark-fg sm:p-8 on-dark">
          <h2 className="font-heading text-lg font-bold text-accent">{t(locale, 'vision')}</h2>
          <p className="mt-2 text-xl font-medium sm:text-2xl">{v.vision || DEFAULT_VISION[locale]}</p>
        </div>
        {missions.length > 0 && (
          <section aria-labelledby="missions" className="mt-8">
            <h2 id="missions" className="text-2xl font-bold">{t(locale, 'missions')}</h2>
            <ol className="mt-4 space-y-3">
              {missions.map((m, i) => (
                <li key={m.id || i} className="card flex gap-4">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent font-heading font-bold text-accent-fg">{i + 1}</span>
                  <p className="whitespace-pre-line">{m.itemText}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div className="mt-6"><Rich data={v.missionAndStrategy} /></div>
      </>
    )
  } else if (section === 'culture') {
    const c = g('cultureMotto')
    body = (
      <>
        {c.motto && <p className="rounded-2xl bg-tint p-6 font-heading text-2xl font-bold text-brand">{c.motto}</p>}
        {c.detailText && <p className="mt-4 max-w-[46rem] whitespace-pre-line text-lg leading-[1.85]">{c.detailText}</p>}
        {mediaBlock(c, title)}
        <div className="mt-4"><Rich data={c.description} /></div>
        {!c.motto && !c.detailText && !c.description && !c.mediaAttachment?.uploadedMedia && empty}
      </>
    )
  }

  return (
    <>
      <PageHeader locale={locale} title={title} crumbs={[{ label: t(locale, 'about') }, { label: title }]} />
      <PageBody>
        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav aria-label={t(locale, 'about')}>
              <ul className="space-y-1">
                {ABOUT_SECTIONS.map((s) => (
                  <li key={s}>
                    <Link
                      href={`/${locale}/about/${s}`}
                      aria-current={s === section ? 'page' : undefined}
                      className="block rounded-lg px-3 py-2.5 text-ink no-underline hover:bg-tint aria-[current=page]:bg-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand-fg"
                    >
                      {t(locale, ABOUT_KEY[s])}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          <div className="lg:col-span-9">{body}</div>
        </div>
      </PageBody>
    </>
  )
}
