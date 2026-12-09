import React from 'react'

interface Props {
  title: string
  pdfDownloadUrl?: string | null
  pageImageUrls?: string[] | null
  allowDownload?: boolean
}

export function PdfDocumentViewer({ title, pdfDownloadUrl, pageImageUrls, allowDownload = true }: Props) {
  if (!pdfDownloadUrl && (!pageImageUrls || pageImageUrls.length === 0)) return null

  return (
    <div className="my-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-900/15 bg-afrims-surface px-4 py-3">
        <span className="text-sm font-semibold text-afrims">📄 เอกสารแนบ: {title}</span>
        {allowDownload && pdfDownloadUrl && (
          <a
            href={pdfDownloadUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-afrims px-4 py-2 text-xs font-semibold text-white hover:bg-afrims-light"
          >
            ดาวน์โหลดไฟล์ PDF
          </a>
        )}
      </div>

      {/* แสดงหน้าเอกสาร PDF เป็นรูปภาพเรียงต่อกันทีละหน้า */}
      {pageImageUrls && pageImageUrls.length > 0 && (
        <div className="space-y-4">
          {pageImageUrls.map((imgUrl, idx) => (
            <div key={imgUrl} className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
              <img src={imgUrl} alt={`${title} - หน้าที่ ${idx + 1}`} className="w-full h-auto" loading="lazy" />
              <div className="border-t bg-gray-50 px-3 py-1.5 text-right text-xs text-gray-500">
                หน้า {idx + 1} / {pageImageUrls.length}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
