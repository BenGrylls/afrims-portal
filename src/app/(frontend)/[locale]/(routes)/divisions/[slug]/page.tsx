import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { DIVISION_SLUGS, DIV_KEY } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { Rich } from '@/components/Rich'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

export const dynamic = 'force-dynamic'

// ข้อมูลตั้งต้นกรณียังไม่ได้กรอกใน CMS (ไม่แสดงข้อความของผู้ดูแลต่อสาธารณะ)
const DEFAULTS: Record<string, { desc: string; units: string[] }> = {
  admin: { desc: 'รับผิดชอบงานธุรการ สารบรรณ กำลังพล งบประมาณ แผนงาน และสนับสนุนการบริหารจัดการของทุกกองงานภายในสถาบัน', units: ['งานธุรการและสารบรรณ', 'งานกำลังพลและงบประมาณ', 'งานแผนและโครงการ'] },
  research: { desc: 'ศึกษาวิจัยโรคติดเชื้อที่เป็นอุปสรรคต่อการปฏิบัติการทางทหารและความมั่นคงของชาติ', units: ['แผนกจุลชีววิทยา', 'แผนกระบาดวิทยา', 'แผนกพยาธิวิทยา'] },
  analysis: { desc: 'วิเคราะห์วิจัยโรคไม่ติดเชื้อและโรคติดเชื้อที่มีความสำคัญต่อกำลังพลกองทัพบกและประชาชน', units: ['แผนกชีวเคมี', 'แผนกยาเสพติดและพิษวิทยา', 'แผนกผลิตและควบคุมมาตรฐาน', 'แผนกสัตว์ทดลอง'] },
  others: { desc: 'หน่วยงานสนับสนุนและองค์กรความร่วมมือทางวิชาการวิจัยในสังกัดสถาบัน', units: ['มูลนิธิสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร', 'คณะกรรมการพัฒนาและส่งเสริมการวิจัย สวพท.', 'ศูนย์วิจัยทางคลินิก (CRC)', 'หน่วยวิจัยฝ่ายสหรัฐฯ (USAMD-AFRIMS)'] },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  return DIV_KEY[slug] ? { title: t(toLocale(locale), DIV_KEY[slug]) } : {}
}

export default async function DivisionPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: l, slug } = await params
  const locale = toLocale(l)
  if (!(DIVISION_SLUGS as readonly string[]).includes(slug)) notFound()

  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'divisions', where: { slug: { equals: slug } }, locale, limit: 1, depth: 1 })
  const div: any = res.docs[0]
  const fallback = DEFAULTS[slug]

  const title = div?.title || t(locale, DIV_KEY[slug])
  const summary = div?.summary || (locale === 'th' ? fallback.desc : '')
  const subUnits: any[] = Array.isArray(div?.subUnits) && div.subUnits.length ? div.subUnits : locale === 'th' ? fallback.units.map((u) => ({ unitName: u })) : []
  const media = mediaOf(div?.mediaAttachment?.uploadedMedia)
  const pdf = mediaOf(div?.pdfDocument)

  return (
    <>
      <PageHeader locale={locale} title={title} lead={summary} crumbs={[{ label: t(locale, 'units') }, { label: t(locale, DIV_KEY[slug]) }]} />
      <PageBody>
        <nav aria-label={t(locale, 'units')} className="mb-8">
          <ul className="flex flex-wrap gap-2">
            {DIVISION_SLUGS.map((s) => (
              <li key={s}>
                <Link href={`/${locale}/divisions/${s}`} aria-current={s === slug ? 'page' : undefined} className="btn btn-sm btn-outline aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg">
                  {t(locale, DIV_KEY[s])}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <SafeVideoEmbed uploadedFileUrl={media?.url} mimeType={media?.mimeType} alt={media?.alt} videoUrl={div?.mediaAttachment?.externalVideoUrl} title={title} locale={locale} />
        <Rich data={div?.overview} />

        {subUnits.length > 0 && (
          <section aria-labelledby="subunits" className="mt-8">
            <h2 id="subunits" className="section-title">{t(locale, 'subUnits')}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {subUnits.map((u, i) => (
                <li key={u.id || i} className="card">
                  <h3 className="text-lg font-bold">{u.unitName}</h3>
                  {u.description && <p className="mt-2 whitespace-pre-line text-[0.95rem] text-muted">{u.description}</p>}
                  {/^https?:\/\//i.test(u.externalUrl || '') && (
                    <a href={u.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold">
                      {t(locale, 'openUnitLink')} <span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        <PdfDocumentViewer title={title} pdfDownloadUrl={pdf?.url} pageImageUrls={div?.renderedPdfPageUrls} fileSize={pdf?.filesize} locale={locale} />
      </PageBody>
    </>
  )
}
