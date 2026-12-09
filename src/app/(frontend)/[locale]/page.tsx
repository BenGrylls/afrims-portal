import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale = rawLocale === 'en' ? 'en' : 'th'
  const payload = await getPayload({ config })

  const [settings, projectsRes, reportsRes, procRes, extLinksRes] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', locale }),
    payload.find({ collection: 'projects-and-reports', where: { itemType: { equals: 'project' } }, locale, limit: 7 }),
    payload.find({ collection: 'projects-and-reports', where: { itemType: { equals: 'annual_report' } }, locale, limit: 3 }),
    payload.find({ collection: 'procurements', where: { status: { equals: 'published' } }, limit: 6, sort: '-publishedDate' }),
    payload.find({ collection: 'external-links', locale, sort: 'sortOrder', limit: 20 }),
  ])

  const heroMedia = typeof settings?.hero?.mediaAttachment?.uploadedMedia === 'object'
    ? settings.hero.mediaAttachment.uploadedMedia
    : null

  return (
    <div>
      {/* Hero Section (ธีมสีเขียวเข้มกองทัพบก + ทอง) */}
      <section className="bg-gradient-to-br from-afrims-dark via-afrims to-afrims-light py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <span className="inline-block rounded-full border border-afrims-gold/50 bg-afrims-gold/20 px-3 py-1 text-xs font-semibold text-afrims-goldBright">
            {settings?.hero?.eyebrow || 'กรมแพทย์ทหารบก • ศูนย์กลางการวิจัยและพัฒนาวิทยาศาสตร์การแพทย์ทหาร'}
          </span>
          <h1 className="mt-4 max-w-3xl text-2xl font-bold leading-snug md:text-4xl">
            {settings?.hero?.headline || 'เป็นเลิศด้านการวิจัยทางการแพทย์ทหาร เป็นที่ยอมรับในระดับประเทศและภูมิภาค'}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 md:text-base">{settings?.hero?.subheadline}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/labs/infectious`}
              className="rounded-lg bg-afrims-gold px-5 py-2.5 text-sm font-bold text-afrims-dark hover:bg-afrims-goldBright"
            >
              การตรวจทางห้องปฏิบัติการ
            </Link>
            <Link
              href={`/${locale}/procurement`}
              className="rounded-lg border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              ค้นหาประกาศจัดซื้อจัดจ้าง
            </Link>
          </div>

          <div className="max-w-xl">
            <SafeVideoEmbed
              videoUrl={settings?.hero?.mediaAttachment?.externalVideoUrl}
              uploadedFileUrl={heroMedia?.url}
              mimeType={heroMedia?.mimeType}
            />
          </div>
        </div>
      </section>

      {/* โครงการเด่น 7 โครงการ & รายงานประจำปี */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-xl font-bold text-afrims">โครงการเด่น (Our Projects)</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projectsRes.docs.map((proj: any) => (
            <div key={proj.id} className="rounded-xl border border-emerald-900/15 bg-white p-5 shadow-sm">
              <span className="text-[11px] font-bold uppercase text-afrims-light">{proj.tag}</span>
              <h3 className="mt-1 font-bold">{proj.title}</h3>
              <p className="mt-2 text-xs text-gray-600">{proj.summary}</p>
              {proj.externalUrl && (
                <a
                  href={proj.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-semibold text-afrims underline"
                >
                  ไปยังระบบงาน ↗
                </a>
              )}
            </div>
          ))}
        </div>

        {/* รายการประกาศจัดซื้อจัดจ้างล่าสุด */}
        <div className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-afrims">ประกาศจัดซื้อจัดจ้างล่าสุด</h2>
            <Link href={`/${locale}/procurement`} className="text-xs font-semibold text-afrims underline">
              ดูทั้งหมดและค้นหา →
            </Link>
          </div>
          <div className="mt-4 divide-y rounded-xl border bg-white">
            {procRes.docs.map((doc: any) => (
              <div key={doc.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                <div>
                  <div className="font-semibold">{doc.title}</div>
                  <div className="text-xs text-gray-500">ปีงบประมาณ {doc.fiscalYear} • วงเงิน {doc.budgetAmount || '-'}</div>
                </div>
                <Link
                  href={`/${locale}/procurement?q=${encodeURIComponent(doc.title)}`}
                  className="rounded bg-afrims px-3 py-1.5 text-xs font-semibold text-white"
                >
                  เปิดดู / ดาวน์โหลด PDF
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* รายงานประจำปี */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-afrims">รายงานประจำปี (Annual Report)</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {reportsRes.docs.map((rep: any) => (
              <div key={rep.id} className="rounded-xl border bg-white p-4 shadow-sm">
                <span className="rounded bg-afrims px-2 py-0.5 text-xs font-bold text-afrims-goldBright">พ.ศ. {rep.tag}</span>
                <h3 className="mt-2 text-sm font-bold">{rep.title}</h3>
                <p className="mt-1 text-xs text-gray-600">{rep.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* แถบเมนูลิงก์ไปยังเว็บไซต์ภายนอก (เพิ่ม/ลบได้จากหน้า Admin) */}
        {extLinksRes.docs.length > 0 && (
          <div className="mt-12 border-t pt-8">
            <h3 className="text-sm font-bold text-afrims">หน่วยงานและเว็บไซต์ภายนอกที่เกี่ยวข้อง</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {extLinksRes.docs.map((lnk: any) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-emerald-900/20 bg-white px-4 py-1.5 text-xs font-semibold text-afrims hover:border-afrims-gold hover:bg-afrims-goldSoft"
                >
                  {lnk.label} ↗
                </a>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
