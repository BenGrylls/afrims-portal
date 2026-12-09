import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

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
  if (!div) {
    return <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-gray-500">ยังไม่มีข้อมูลในหน้านี้ (สามารถเพิ่มได้ที่หน้า Admin)</div>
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
                <a
                  href={u.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-afrims underline"
                >
                  เปิดลิงก์หน่วยงาน ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <PdfDocumentViewer
        title={div.title}
        pdfDownloadUrl={pdfObj?.url}
        pageImageUrls={div.r
