import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

const LAB_TITLES: Record<string, string> = {
  infectious: 'การตรวจวินิจฉัยโรคติดเชื้อ',
  health: 'การตรวจสุขภาพประจำปี',
  narcotics: 'การตรวจวิเคราะห์สารเสพติด',
  environment: 'การตรวจวิเคราะห์สิ่งแวดล้อม',
  manual: 'คู่มือการเก็บ และส่งตรวจ ตัวอย่างทางห้องปฏิบัติการ',
}

export default async function LabSubPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}) {
  const { locale, category } = await params
  const payload = await getPayload({ config })

  const articles = await payload.find({
    collection: 'lab-articles',
    where: { subPageCategory: { equals: category } },
    locale: locale === 'en' ? 'en' : 'th',
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-xs font-bold uppercase text-afrims-light">การตรวจทางห้องปฏิบัติการ</div>
      <h1 className="mt-1 text-2xl font-bold text-afrims">{LAB_TITLES[category] || category}</h1>

      <div className="mt-6 space-y-6">
        {articles.docs.map((item: any) => {
          const upMedia = typeof item.mediaAttachment?.uploadedMedia === 'object' ? item.mediaAttachment.uploadedMedia : null
          const pdfObj = typeof item.pdfDocument === 'object' ? item.pdfDocument : null

          return (
            <article key={item.id} className="rounded-xl border border-emerald-900/15 bg-white p-6 shadow-sm">
              <div className="text-xs font-semibold text-afrims-light">{item.department}</div>
              <h2 className="mt-1 text-lg font-bold">{item.title}</h2>
              <p className="mt-2 text-sm text-gray-700">{item.summary}</p>

              {/* ตารางอัตราค่าบริการ (ถ้ามี) */}
              {Array.isArray(item.feeRates) && item.feeRates.length > 0 && (
                <div className="my-4 overflow-x-auto rounded-lg border">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-afrims-surface font-bold">
                      <tr>
                        <th className="p-3">รายการทดสอบ</th>
                        <th className="p-3 text-right">อัตราค่าบริการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {item.feeRates.map((f: any, idx: number) => (
                        <tr key={idx}>
                          <td className="p-3">{f.testItem}</td>
                          <td className="p-3 text-right font-semibold">{f.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* รูปภาพ / .mp4 / .wav / คลิป YouTube, Facebook, TikTok */}
              <SafeVideoEmbed
                videoUrl={item.mediaAttachment?.externalVideoUrl}
                uploadedFileUrl={upMedia?.url}
                mimeType={upMedia?.mimeType}
                title={item.title}
              />

              {/* แสดงเอกสาร PDF เป็นรูปภาพทีละหน้าอัตโนมัติ */}
              <PdfDocumentViewer
                title={item.title}
                pdfDownloadUrl={pdfObj?.url}
                pageImageUrls={item.renderedPdfPageUrls}
                allowDownload={true}
              />

              {item.externalLink && (
                <a
                  href={item.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block rounded-lg border border-afrims px-4 py-1.5 text-xs font-semibold text-afrims hover:bg-afrims-surface"
                >
                  ไปยังลิงก์ที่เกี่ยวข้อง ↗
                </a>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
