import React from 'react'
import { formatBytes, t, type Locale } from '@/lib/i18n'
import { InteractivePdfTrigger } from '@/components/portal/InteractivePdfModal'

interface Props {
  title: string
  pdfDownloadUrl?: string | null
  viewPdfUrl?: string | null
  pageImageUrls?: string[] | null
  allowDownload?: boolean
  fileSize?: number | null
  locale?: Locale
}

export function PdfDocumentViewer({
  title,
  pdfDownloadUrl,
  viewPdfUrl,
  pageImageUrls,
  allowDownload = true,
  fileSize,
  locale = 'th',
}: Props) {
  const pages = Array.isArray(pageImageUrls) ? pageImageUrls : []
  const effectiveViewUrl = viewPdfUrl || pdfDownloadUrl || null
  const effectiveDownloadUrl = pdfDownloadUrl || viewPdfUrl || null

  if (!effectiveViewUrl && pages.length === 0) return null

  const sizeText = fileSize ? formatBytes(fileSize) : ''
  const readLabel = locale === 'th' ? 'เปิดอ่านเต็มจอ' : 'Read full screen'

  return (
    <div className="my-6 space-y-4">
      {/* แถบหัวเอกสาร + ปุ่มเปิดอ่านเต็มจอ (Interactive) / ดาวน์โหลดไฟล์จริง */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-tint/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-bold text-ink sm:text-base">{title}</p>
            <p className="text-xs text-muted sm:text-sm">
              PDF{sizeText ? ` · ${sizeText}` : ''}
              {pages.length > 0 ? ` · ${pages.length} ${t(locale, 'page')}` : ''}
            </p>
          </div>
        </div>

        {effectiveViewUrl && (
          <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
            <InteractivePdfTrigger
              pdfUrl={effectiveViewUrl}
              downloadUrl={effectiveDownloadUrl || undefined}
              title={title}
              locale={locale}
              ariaLabel={`${readLabel} ${title}`}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#e5a00d] px-4 py-2 text-sm font-bold text-[#0a2618] shadow-sm transition hover:brightness-105 sm:w-auto"
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
              <span>{readLabel}</span>
            </InteractivePdfTrigger>

            {allowDownload && effectiveDownloadUrl && (
              <a
                href={effectiveDownloadUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary min-h-[44px] w-full justify-center whitespace-nowrap sm:w-auto"
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                </svg>
                <span>{t(locale, 'download')} PDF</span>
                <span className="sr-only"> {title} {t(locale, 'opensNewTab')}</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* ตัวแสดงผลเอกสาร: แสดงภาพทีละหน้า หรือฝัง PDF บน PC/iPad + การ์ดแตะเปิดบนมือถือ */}
      {pages.length > 0 ? (
        <ol className="space-y-4">
          {pages.map((imgUrl, idx) => (
            <li key={imgUrl} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgUrl}
                alt={`${title} — ${t(locale, 'page')} ${idx + 1}`}
                className="h-auto w-full"
                loading="lazy"
              />
              <div className="border-t border-line bg-tint px-4 py-2 text-right text-xs font-medium text-muted sm:text-sm">
                {t(locale, 'page')} {idx + 1} / {pages.length}
              </div>
            </li>
          ))}
        </ol>
      ) : effectiveViewUrl ? (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-sm sm:block">
            <iframe
              src={`${effectiveViewUrl}#view=FitH`}
              title={title}
              loading="lazy"
              className="h-[72vh] min-h-[480px] w-full bg-tint"
            />
          </div>
          <InteractivePdfTrigger
            pdfUrl={effectiveViewUrl}
            downloadUrl={effectiveDownloadUrl || undefined}
            title={title}
            locale={locale}
            ariaLabel={`${readLabel} ${title}`}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-brand/25 bg-tint/70 px-4 py-8 text-center transition hover:border-brand/50 sm:hidden"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0d3b26] text-[#e5a00d] shadow-sm">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </span>
            <span className="font-heading text-base font-bold text-ink">{readLabel}</span>
            <span className="text-xs text-muted">
              {locale === 'th' ? 'แตะเพื่อเปิดอ่านแบบเต็มจอ รองรับซูมและเลื่อนหน้า' : 'Tap to open full-screen PDF reader'}
            </span>
          </InteractivePdfTrigger>
        </>
      ) : null}
    </div>
  )
}