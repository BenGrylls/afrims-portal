import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

const DEFAULT_DIVISIONS: Record<string, { title: string; desc: string; units: string[] }> = {
  admin: {
    title: 'กองอำนวยการ (Administrative Division)',
    desc: 'รับผิดชอบงานธุรการ สารบรรณ กำลังพล งบประมาณ แผนงาน และสนับสนุนการบริหารจัดการของทุกกองงานภายในสถาบัน',
    units: ['งานธุรการและสารบรรณ', 'งานกำลังพลและงบประมาณ', 'งานแผนและโครงการ'],
  },
  research: {
    title: 'กองวิจัย (Research Division)',
    desc: 'ศึกษาวิจัยโรคติดเชื้อที่เป็นอุปสรรคต่อการปฏิบัติการทางทหารและความมั่นคงของชาติ',
    units: ['แผนกจุลชีววิทยา', 'แผนกระบาดวิทยา', 'แผนกพยาธิวิทยา'],
  },
  analysis: {
    title: 'กองวิเคราะห์ (Analysis Division)',
    desc: 'วิเคราะห์วิจัยโรคไม่ติดเชื้อและโรคติดเชื้อที่มีความสำคัญต่อกำลังพลกองทัพบกและประชาชน',
    units: ['แผนกชีวเคมี', 'แผนกยาเสพติดและพิษวิทยา', 'แผนกผลิตและควบคุมมาตรฐาน', 'แผนกสัตว์ทดลอง'],
  },
  others: {
    title: 'หน่วยงานอื่น ๆ ในสังกัดและความร่วมมือ',
    desc: 'หน่วยงานสนับสนุนและองค์กรความร่วมมือทางวิชาการวิจัยในสังกัดสถาบัน',
    units: [
      'มูลนิธิสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร',
      'คณะกรรมการพัฒนาและส่งเสริมการวิจัย สวพท.',
      'ศูนย์วิจัยทางคลินิก (CRC)',
      'หน่วยวิจัยฝ่ายสหรัฐฯ (USAMD-AFRIMS)',
    ],
  },
}

export default async function DivisionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const payload = await getPayload({ config })

  const res = await payload.find({
    collection: 'divisions',
    where: { slug: { equals: slug } },
    locale: locale === 'en' ? 'en' : 'th',
    limit: 1,
  })

  const div: any = res.docs[0]
  const fallback = DEFAULT_DIVISIONS[slug] || DEFAULT_DIVISIONS.admin

  if (!div) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="text-xs font-bold uppercase text-afrims-light">หน่วยงานภายใน</div>
        <h1 className="mt-1 text-2xl font-bold text-afrims">{fallback.title}</h1>
        <p className="mt-2 text-sm text-gray-700">{fallback.desc}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {fallback.units.map((u) => (
            <div key={u} className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="font-bold text-afrims">{u}</h2>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-lg border border-amber-200 bg-afrims-goldSoft p-4 text-xs text-amber-950">
          แก้ไขหรือเพิ่มข้อมูลกองงานนี้ได้ที่{' '}
          <Link href="/admin/collections/divisions" className="font-bold underline">
            หน้า Admin CMS → Divisions
          </Link>
        </div>
      </div>
    )
  }

  const upMedia = typeof div.mediaAttachment?.uploadedMedia === 'object' ? div.mediaAttachment.uploadedMedia : null
  const pdfObj = typeof div.pdfDocument === 'object' ? div.pdfDocument : null

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-xs font-bold uppercase text-afrims-light">หน่วยงานภายใน</div>
      <h1 className="mt-1 text-2xl font-bold text-afrims">{div.title}</h1>
      <SafeVideoEmbed
        videoUrl={div.mediaAttachment?.externalVideoUrl}
        uploadedFileUrl={upMedia?.url}
        mimeType={upMedia?.mimeType}
        title={div.title}
      />
      {Array.isArray(div.subUnits) && div.subUnits.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {div.subUnits.map((u: any, idx: number) => (
            <div key={idx} className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="font-bold text-afrims">{u.unitName}</h2>
              <p className="mt-1.5 text-xs text-gray-600">{u.description}</p>
              {u.externalUrl && (
                <a href={u.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-afrims underline">
                  เปิดลิงก์หน่วยงาน ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}
      <PdfDocumentViewer title={div.title} pdfDownloadUrl={pdfObj?.url} pageImageUrls={div.renderedPdfPageUrls} />
    </div>
  )
}