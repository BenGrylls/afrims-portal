import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'

export default async function ExecutivesPage({
  params,
}: {
  params: Promise<{ locale: string; type: string }>
}) {
  const { locale, type } = await params
  const recordType = type === 'directory' ? 'directory' : 'current'
  const payload = await getPayload({ config })

  const execs = await payload.find({
    collection: 'executives',
    where: { recordType: { equals: recordType } },
    sort: 'orderNumber',
    locale: locale === 'en' ? 'en' : 'th',
    limit: 100,
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-xs font-bold uppercase text-afrims-light">ผู้บริหาร</div>
      <h1 className="mt-1 text-2xl font-bold text-afrims">
        {recordType === 'current' ? 'ผู้บังคับบัญชา' : 'ทำเนียบผู้บังคับบัญชา'}
      </h1>

      {recordType === 'current' ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {execs.docs.map((ex: any) => {
            const mediaObj = typeof ex.mediaAttachment?.uploadedMedia === 'object' ? ex.mediaAttachment.uploadedMedia : null
            return (
              <div key={ex.id} className="rounded-xl border bg-white p-5 shadow-sm">
                <SafeVideoEmbed
                  uploadedFileUrl={mediaObj?.url}
                  mimeType={mediaObj?.mimeType}
                  videoUrl={ex.mediaAttachment?.externalVideoUrl}
                  title={ex.fullName}
                />
                <h2 className="mt-3 text-base font-bold text-afrims">{ex.fullName}</h2>
                <p className="text-xs text-gray-600">{ex.position}</p>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-afrims-surface font-bold text-afrims">
              <tr>
                <th className="p-3.5">ลำดับ</th>
                <th className="p-3.5">ยศ – ชื่อ – สกุล</th>
                <th className="p-3.5">ตำแหน่ง</th>
                <th className="p-3.5">วาระการดำรงตำแหน่ง</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {execs.docs.map((ex: any) => (
                <tr key={ex.id}>
                  <td className="p-3.5 font-semibold">{ex.orderNumber}</td>
                  <td className="p-3.5">{ex.fullName}</td>
                  <td className="p-3.5">{ex.position}</td>
                  <td className="p-3.5 text-gray-600">{ex.termPeriod || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
