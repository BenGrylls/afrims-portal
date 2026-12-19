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

export function PdfDocumentViewer({
  title,
  pdfDownloadUrl,
  pageImageUrls,
  allowDownload = true,
  fileSize,
  locale = 'th',
}: Props) {
  const pages = Array.isArray(pageImageUrls) ? pageImageUrls : []
  if (!pdfDownloadUrl && pages.length === 0) return null

  const sizeText = fileSize ? formatBytes(fileSize) : ''

  return (
    <div className="my-6 space-y-4">
      {/* แถบหัวเอกสาร + ปุ่มเปิดอ่านเต็มจอ / ดาวน์โหลด */}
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

        {pdfDownloadUrl && (
          <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0">
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-brand/30 bg-surface px-4 py-2 text-sm font-semibold text-brand no-underline transition hover:border-brand hover:bg-brand hover:text-brand-fg sm:w-auto"
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span>{locale === 'th' ? 'เปิดอ่านเต็มจอ' : 'Open full screen'}</span>
              <span className="sr-only"> {title} {t(locale, 'opensNewTab')}</span>
            </a>

            {allowDownload && (
              <a
                href={pdfDownloadUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary min-h-[44px] w-full justify-center sm:w-auto"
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

      {/* ตัวแสดงผลเอกสาร: แสดงเป็นภาพทีละหน้า หรือฝัง PDF Viewer อัตโนมัติ */}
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
      ) : pdfDownloadUrl ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <iframe
            src={`${pdfDownloadUrl}#view=FitH`}
            title={title}
            loading="lazy"
            className="h-[72vh] min-h-[480px] w-full bg-tint"
          />
          <p className="border-t border-line bg-tint px-4 py-2 text-center text-xs text-muted sm:hidden">
            {locale === 'th'
              ? 'หากดูบนมือถือไม่สะดวก แตะปุ่ม "เปิดอ่านเต็มจอ" ด้านบนได้เลยครับ'
              : 'Tap "Open full screen" above for the best mobile PDF reading experience.'}
          </p>
        </div>
      ) : null}
    </div>
  )
}