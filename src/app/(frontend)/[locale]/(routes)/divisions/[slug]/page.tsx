import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { DIVISION_SLUGS, DIV_KEY } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Rich } from '@/components/Rich'
import { ContentBlocks } from '@/components/ContentBlocks'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'
import { ShareLinkButton } from '@/components/ShareLinkButton'

export const dynamic = 'force-dynamic'

// ข้อมูลตั้งต้นเฉพาะกรณียังไม่มีข้อมูลใน CMS เลย
const DEFAULTS: Record<string, { desc: string; units: string[] }> = {
  admin: { desc: 'รับผิดชอบงานธุรการ สารบรรณ กำลังพล งบประมาณ แผนงาน และสนับสนุนการบริหารจัดการของทุกกองงานภายในสถาบัน', units: ['งานธุรการและสารบรรณ', 'งานกำลังพลและงบประมาณ', 'งานแผนและโครงการ'] },
  research: { desc: 'ศึกษาวิจัยโรคติดเชื้อที่เป็นอุปสรรคต่อการปฏิบัติการทางทหารและความมั่นคงของชาติ', units: ['แผนกจุลชีววิทยา', 'แผนกระบาดวิทยา', 'แผนกพยาธิวิทยา'] },
  analysis: { desc: 'วิเคราะห์วิจัยโรคไม่ติดเชื้อและโรคติดเชื้อที่มีความสำคัญต่อกำลังพลกองทัพบกและประชาชน', units: ['แผนกชีวเคมี', 'แผนกยาเสพติดและพิษวิทยา', 'แผนกผลิตและควบคุมมาตรฐาน', 'แผนกสัตว์ทดลอง'] },
  others: { desc: 'หน่วยงานสนับสนุนและองค์กรความร่วมมือทางวิชาการวิจัยในสังกัดสถาบัน', units: ['มูลนิธิสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร', 'คณะกรรมการพัฒนาและส่งเสริมการวิจัย สวพท.', 'ศูนย์วิจัยทางคลินิก (CRC)', 'หน่วยวิจัยฝ่ายสหรัฐฯ (USAMD-AFRIMS)'] },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: l, slug } = await params
  const locale = toLocale(l)
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'divisions', where: { slug: { equals: slug } }, locale, limit: 1, depth: 0 })
    const doc: any = res.docs[0]
    if (doc?.title) return { title: doc.title, description: doc.summary || undefined }
  } catch {
    // fallback ด้านล่าง
  }
  return DIV_KEY[slug] ? { title: t(locale, DIV_KEY[slug]) } : {}
}

export default async function DivisionPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: l, slug } = await params
  const locale = toLocale(l)

  const payload = await getPayloadClient()
  const [res, allRes] = await Promise.all([
    payload.find({ collection: 'divisions', where: { slug: { equals: slug } }, locale, limit: 1, depth: 2 }).catch(() => ({ docs: [] as any[] })),
    payload.find({ collection: 'divisions', sort: 'orderNumber', locale, limit: 100, depth: 0 }).catch(() => ({ docs: [] as any[] })),
  ])

  const div: any = res.docs[0]
  const cmsDocs = (allRes.docs as any[]).filter((d) => d?.slug)
  const hasCmsData = cmsDocs.length > 0

  // หากมีข้อมูลใน CMS แล้ว ให้ยึดตามรายการใน CMS (ลบออก = 404, เพิ่มใหม่ = ขึ้นทันที)
  if (hasCmsData ? !div : !(DIVISION_SLUGS as readonly string[]).includes(slug)) {
    notFound()
  }

  const navItems: { slug: string; label: string }[] = hasCmsData
    ? cmsDocs.map((d) => ({
        slug: d.slug,
        label: d.title || (DIV_KEY[d.slug] ? t(locale, DIV_KEY[d.slug]) : d.slug),
      }))
    : DIVISION_SLUGS.map((s) => ({ slug: s, label: t(locale, DIV_KEY[s]) }))

  const fallback = DEFAULTS[slug]
  const title = div?.title || (DIV_KEY[slug] ? t(locale, DIV_KEY[slug]) : slug)
  const rawSummary = div?.summary || (!hasCmsData && locale === 'th' ? fallback?.desc || '' : '')
  const summary = rawSummary && rawSummary.trim() !== title.trim() ? rawSummary : undefined

  const subUnits: any[] =
    Array.isArray(div?.subUnits) && div.subUnits.length
      ? div.subUnits
      : !hasCmsData && locale === 'th' && fallback?.units
        ? fallback.units.map((u) => ({ unitName: u }))
        : []

  const leaders: any[] = Array.isArray(div?.leaders) ? div.leaders : []
  const chiefs = leaders.filter((x) => x?.level === 'chief')
  const deputies = leaders.filter((x) => x?.level === 'deputy')
  const heads = leaders.filter((x) => x?.level !== 'chief' && x?.level !== 'deputy')

  const blocks: any[] = Array.isArray(div?.contentBlocks) ? div.contentBlocks : []
  const media = mediaOf(div?.mediaAttachment?.uploadedMedia)
  const hasMedia = Boolean(media?.url || div?.mediaAttachment?.externalVideoUrl)
  const pdf = mediaOf(div?.pdfDocument)

  const idx = navItems.findIndex((it) => it.slug === slug)
  const prevItem = idx > 0 ? navItems[idx - 1] : null
  const nextItem = idx >= 0 && idx < navItems.length - 1 ? navItems[idx + 1] : null

  const renderLeaderImg = (photo: any, name: string) => {
    const m = mediaOf(photo)
    return m?.url ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={m.url} alt={name} loading="lazy" className="h-full w-full object-cover object-top" />
    ) : (
      <span aria-hidden="true" className="flex h-full w-full items-end justify-center text-muted">
        <svg viewBox="0 0 24 24" width="60%" fill="currentColor" opacity=".3">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 22c0-4.4 3.6-8 8-8s8 3.6 8 8z" />
        </svg>
      </span>
    )
  }

  return (
    <>
      <PageHeader locale={locale} title={title} lead={summary} crumbs={[{ label: t(locale, 'units') }, { label: title }]} />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* เมนูหน่วยงานแบบ Responsive (ดึงจาก CMS อัตโนมัติ) */}
          <aside className="min-w-0 lg:col-span-3">
            <nav
              aria-label={t(locale, 'units')}
              className="lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:p-3 lg:shadow-sm"
            >
              <p className="hidden px-3 pb-2 text-xs font-bold uppercase tracking-wider text-muted lg:block">
                {t(locale, 'units')}
              </p>
              <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                {navItems.map((item) => (
                  <li key={item.slug} className="shrink-0">
                    <Link
                      href={`/${locale}/divisions/${item.slug}`}
                      aria-current={item.slug === slug ? 'page' : undefined}
                      className="inline-flex min-h-[44px] items-center justify-between whitespace-nowrap rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink no-underline transition hover:border-brand/40 hover:bg-tint hover:text-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand-fg lg:flex lg:w-full lg:whitespace-normal lg:border-transparent lg:bg-transparent lg:px-3.5"
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true" className="hidden text-xs opacity-70 lg:inline">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* แพลตเทิร์นเนื้อหามาตรฐานเหมือนกันทุกหน่วยงาน */}
          <div className="min-w-0 space-y-10 lg:col-span-9">
            {/* 1. ภารกิจและรายละเอียดเพิ่มเติม */}
            {div?.overview && (
              <section aria-labelledby="division-overview" className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
                <h2 id="division-overview" className="mb-4 font-heading text-xl font-bold text-ink sm:text-2xl">
                  {locale === 'th' ? 'ภารกิจและรายละเอียด' : 'Mission & Overview'}
                </h2>
                <Rich data={div.overview} />
              </section>
            )}

            {/* 2. โครงสร้างและผู้บริหารหน่วยงาน (รองรับทั้งแบบกรอก CMS และรูปผังแบบเดิม) */}
            {(leaders.length > 0 || hasMedia) && (
              <section aria-labelledby="division-leaders" className="space-y-6">
                <h2 id="division-leaders" className="font-heading text-xl font-bold text-ink sm:text-2xl">
                  {locale === 'th' ? 'โครงสร้างและผู้บริหารหน่วยงาน' : 'Leadership & Structure'}
                </h2>

                {chiefs.length > 0 && (
                  <div className={chiefs.length === 1 ? 'mx-auto max-w-xl' : 'grid gap-4 md:grid-cols-2'}>
                    {chiefs.map((ld: any, i: number) => (
                      <article
                        key={ld.id || i}
                        className="overflow-hidden rounded-2xl border border-brand/30 bg-surface shadow-sm transition hover:shadow-md sm:grid sm:h-[16rem] sm:grid-cols-12"
                      >
                        <div className="aspect-[3/4] bg-tint sm:col-span-5 sm:aspect-auto sm:h-full">
                          {renderLeaderImg(ld.photo, ld.fullName)}
                        </div>
                        <div className="flex flex-col justify-center p-5 text-center sm:col-span-7 sm:p-6 sm:text-left">
                          <span className="inline-block self-center rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand sm:self-start">
                            {locale === 'th' ? 'หัวหน้าหน่วยงาน' : 'Director'}
                          </span>
                          <h3 className="mt-2.5 font-heading text-lg font-bold leading-snug text-ink sm:text-xl">
                            {ld.fullName}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-muted">{ld.position}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {deputies.length > 0 && (
                  <ul className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
                    {deputies.map((ld: any, i: number) => (
                      <li
                        key={ld.id || i}
                        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:border-brand/30 hover:shadow-md sm:grid sm:h-[14rem] sm:grid-cols-12"
                      >
                        <div className="aspect-[3/4] bg-tint sm:col-span-5 sm:aspect-auto sm:h-full">
                          {renderLeaderImg(ld.photo, ld.fullName)}
                        </div>
                        <div className="flex flex-col justify-center p-4 text-center sm:col-span-7 sm:p-5 sm:text-left">
                          <h3 className="font-heading text-base font-bold leading-snug text-ink sm:text-lg">
                            {ld.fullName}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-muted">{ld.position}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {heads.length > 0 && (
                  <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {heads.map((ld: any, i: number) => (
                      <li
                        key={ld.id || i}
                        className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md"
                      >
                        <div className="aspect-[3/4] bg-tint">
                          {renderLeaderImg(ld.photo, ld.fullName)}
                        </div>
                        <div className="flex flex-1 flex-col justify-center p-4 text-center">
                          <h3 className="font-heading text-base font-bold leading-snug text-ink">{ld.fullName}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted">{ld.position}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {hasMedia && (
                  <SafeVideoEmbed
                    uploadedFileUrl={media?.url}
                    mimeType={media?.mimeType}
                    alt={media?.alt}
                    videoUrl={div?.mediaAttachment?.externalVideoUrl}
                    title={title}
                    locale={locale}
                  />
                )}
              </section>
            )}

            {/* 3. แผนก / หน่วยงานย่อยในสังกัด */}
            {subUnits.length > 0 && (
              <section aria-labelledby="subunits">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="subunits" className="font-heading text-xl font-bold text-ink sm:text-2xl">
                    {t(locale, 'subUnits')}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-tint px-3 py-1 text-xs font-semibold text-muted">
                    {subUnits.length} {locale === 'th' ? 'หน่วยงาน' : 'units'}
                  </span>
                </div>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {subUnits.map((u, i) => (
                    <li
                      key={u.id || i}
                      className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-md"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 font-heading text-sm font-bold text-brand"
                        >
                          {i + 1}
                        </span>
                        <h3 className="pt-0.5 font-heading text-base font-bold leading-snug text-ink sm:text-lg">
                          {u.unitName}
                        </h3>
                      </div>

                      {u.description && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                          {u.description}
                        </p>
                      )}

                      {/^https?:\/\//i.test(u.externalUrl || '') && (
                        <div className="mt-auto pt-4">
                          <a
                            href={u.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-brand/30 bg-brand/5 px-4 py-2 text-sm font-semibold text-brand no-underline transition hover:border-brand hover:bg-brand hover:text-brand-fg sm:w-auto"
                          >
                            <span>{t(locale, 'openUnitLink')}</span>
                            <span aria-hidden="true">↗</span>
                            <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                          </a>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 4. เนื้อหาเพิ่มเติมและเอกสารแนะนำหน่วยงาน (PDF) */}
            {blocks.length > 0 && <ContentBlocks blocks={blocks} locale={locale} title={title} />}

            {pdf?.url && (
              <PdfDocumentViewer
                title={title}
                pdfDownloadUrl={pdf.url}
                pageImageUrls={div?.renderedPdfPageUrls}
                fileSize={pdf.filesize}
                locale={locale}
              />
            )}

            {/* 5. แถบเปลี่ยนหน่วยงาน + ปุ่มแชร์ */}
            <div className="space-y-4 border-t border-line pt-6">
              {(prevItem || nextItem) && (
                <nav
                  aria-label={locale === 'th' ? 'เปลี่ยนหน่วยงานภายใน' : 'Division navigation'}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {prevItem ? (
                    <Link
                      href={`/${locale}/divisions/${prevItem.slug}`}
                      className="group flex min-h-[56px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3 text-left no-underline transition hover:border-brand hover:shadow-sm"
                    >
                      <span className="text-xs font-medium text-muted">
                        ← {locale === 'th' ? 'หน่วยงานก่อนหน้า' : 'Previous'}
                      </span>
                      <span className="mt-0.5 font-heading text-sm font-bold text-ink group-hover:text-brand sm:text-base">
                        {prevItem.label}
                      </span>
                    </Link>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextItem && (
                    <Link
                      href={`/${locale}/divisions/${nextItem.slug}`}
                      className="group flex min-h-[56px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3 text-right no-underline transition hover:border-brand hover:shadow-sm"
                    >
                      <span className="text-xs font-medium text-muted">
                        {locale === 'th' ? 'หน่วยงานถัดไป' : 'Next'} →
                      </span>
                      <span className="mt-0.5 font-heading text-sm font-bold text-ink group-hover:text-brand sm:text-base">
                        {nextItem.label}
                      </span>
                    </Link>
                  )}
                </nav>
              )}

              <div className="flex justify-end">
                <ShareLinkButton locale={locale} title={title} />
              </div>
            </div>
          </div>
        </div>
      </PageBody>
    </>
  )
}