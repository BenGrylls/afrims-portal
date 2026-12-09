import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { PdfDocumentViewer } from '@/components/PdfDocumentViewer'

const PROC_LABELS: Record<string, string> = {
  plan: 'ประกาศแผนจัดซื้อจัดจ้าง',
  tor: 'ประกาศร่างขอบเขตงาน (TOR)',
  invitation: 'ประกาศเชิญชวน',
  median_price: 'ประกาศราคากลาง',
  winner: 'ประกาศผู้ชนะการเสนอราคา',
  contract: 'ข้อมูลสาระสำคัญในสัญญา',
}

export default async function ProcurementPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; year?: string; q?: string }>
}) {
  const { cat, year, q } = await searchParams
  const payload = await getPayload({ config })

  const where: any = { status: { equals: 'published' } }
  if (cat && PROC_LABELS[cat]) where.category = { equals: cat }
  if (year) where.fiscalYear = { equals: year }
  if (q) where.title = { like: q }

  const docs = await payload.find({
    collection: 'procurements',
    where,
    sort: '-publishedDate',
    limit: 50,
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-afrims">
        {cat && PROC_LABELS[cat] ? PROC_LABELS[cat] : 'ประกาศจัดซื้อจัดจ้างทั้งหมด'}
      </h1>

      <form className="mt-5 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-4">
        <input
          type="search"
          name="q"
          defaultValue={q || ''}
          placeholder="ค้นหาชื่อประกาศ..."
          className="rounded-lg border px-3 py-2 text-sm md:col-span-2"
        />
        <select name="cat" defaultValue={cat || ''} className="rounded-lg border px-3 py-2 text-sm">
          <option value="">ทุกหมวดหมู่ (6 หมวด)</option>
          {Object.entries(PROC_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-afrims px-4 py-2 text-sm font-bold text-white hover:bg-afrims-light">
          ค้นหาเอกสาร
        </button>
      </form>

      <div className="mt-6 space-y-4">
        {docs.docs.map((d: any) => {
          const pdfObj = typeof d.pdfFile === 'object' ? d.pdfFile : null
          return (
            <div key={d.id} className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-afrims-surface px-2.5 py-0.5 text-xs font-semibold text-afrims">
                    {PROC_LABELS[d.category] || d.category}
                  </span>
                  <h2 className="mt-2 font-bold">{d.title}</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    ปีงบประมาณ {d.fiscalYear} • วงเงิน: {d.budgetAmount || '-'} บาท
                  </p>
                </div>
                {pdfObj?.url && (
                  <a
                    href={pdfObj.url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-afrims px-4 py-2 text-xs font-bold text-white hover:bg-afrims-light"
                  >
                    ⬇ ดาวน์โหลด PDF
                  </a>
                )}
              </div>

              <details className="mt-3 text-xs">
                <summary className="cursor-pointer font-semibold text-afrims">คลิกเพื่อเปิดดูเอกสาร PDF บนหน้าเว็บ</summary>
                <PdfDocumentViewer
                  title={d.title}
                  pdfDownloadUrl={pdfObj?.url}
                  pageImageUrls={d.renderedPdfPageUrls}
                  allowDownload={true}
                />
              </details>
            </div>
          )
        })}
      </div>
    </div>
  )
}
