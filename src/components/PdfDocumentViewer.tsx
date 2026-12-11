import React from 'react'
import { formatBytes, t, type Locale } from '@/lib/i18n'

interface Props {
  title: string
  pdfDownloadUrl?: string | null
  pageImageUrls?: string[] | null
  allowDownload?: boolean
  fileSize?: number | null
  locale?: Locale
}

export function PdfDocumentViewer({ title, pdfDownloadUrl, pageImageUrls, allowDownload = true, fileSize, locale = 'th' }: Props) {
  const pages = Array.isArray(pageImageUrls) ? pageImageUrls : []
  if (!pdfDownloadUrl && pages.length === 0) return null

  return (
    <div className="my-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-tint px-4 py-3">
        <span className="text-[0.95rem] font-semibold text-ink">
          <span aria-hidden="true">📄 </span>
          {title}
          <span className="ml-2 font-normal text-muted">PDF{fileSize ? ` · ${formatBytes(fileSize)}` : ''}</span>
        </span>
        {allowDownload && pdfDownloadUrl && (
          <a href={pdfDownloadUrl} download target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            {t(locale, 'download')}
            <span className="sr-only"> {title} {t(locale, 'opensNewTab')}</span>
          </a>
        )}
      </div>

      {pages.length > 0 && (
        <ol className="space-y-4">
          {pages.map((imgUrl, idx) => (
            <li key={imgUrl} className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgUrl} alt={`${title} — ${t(locale, 'page')} ${idx + 1}`} className="h-auto w-full" loading="lazy" />
              <div className="border-t border-line bg-tint px-3 py-1.5 text-right text-sm text-muted">
                {t(locale, 'page')} {idx + 1} / {pages.length}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
