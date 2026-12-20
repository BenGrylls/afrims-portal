'use client'

import React, { useMemo, useState } from 'react'
import { InteractivePdfTrigger } from './InteractivePdfModal'

export interface ProjectDocItem {
  id: string
  title: string
  subCategory?: string
  description?: string
  dateLabel?: string
  fileUrl?: string
  fileExt?: string
  fileSize?: string
  isPdf?: boolean
  externalUrl?: string
}

export function ProjectDocsBrowser({
  items,
  locale,
}: {
  items: ProjectDocItem[]
  locale: 'th' | 'en'
}) {
  const [query, setQuery] = useState('')
  const [selectedSub, setSelectedSub] = useState<string>('ALL')

  const subCategories = useMemo(() => {
    const set = new Set<string>()
    for (const it of items) {
      if (it.subCategory) set.add(it.subCategory)
    }
    return Array.from(set)
  }, [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((it) => {
      if (selectedSub !== 'ALL' && it.subCategory !== selectedSub) return false
      if (!q) return true
      return (
        it.title.toLowerCase().includes(q) ||
        (it.subCategory || '').toLowerCase().includes(q) ||
        (it.description || '').toLowerCase().includes(q)
      )
    })
  }, [items, query, selectedSub])

  const readLabel = locale === 'th' ? 'เปิดอ่าน' : 'Read'
  const downloadLabel = locale === 'th' ? 'ดาวน์โหลด' : 'Download'
  const openLinkLabel = locale === 'th' ? 'เปิดลิงก์ ↗' : 'Open link ↗'

  return (
    <div>
      {/* แถบค้นหา + ตัวกรองหมวดย่อย */}
      <div className="mb-6 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                locale === 'th'
                  ? 'ค้นหาชื่อเอกสาร หมวดย่อย หรือคำสำคัญ...'
                  : 'Search document title, category, or keywords...'
              }
              className="min-h-[44px] w-full rounded-xl border border-line bg-tint/40 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none sm:text-base"
            />
          </div>
          <div className="text-sm font-medium text-muted sm:shrink-0">
            {locale === 'th' ? `พบ ${filtered.length} จาก ${items.length} รายการ` : `Showing ${filtered.length} of ${items.length}`}
          </div>
        </div>

        {subCategories.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSelectedSub('ALL')}
              className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition sm:text-sm ${
                selectedSub === 'ALL'
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
              }`}
            >
              {locale === 'th' ? 'ทั้งหมด' : 'All'}
            </button>
            {subCategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSub(sub)}
                className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition sm:text-sm ${
                  selectedSub === sub
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* รายการเอกสาร */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-medium text-muted">
            {locale === 'th' ? 'ไม่พบเอกสารที่ตรงกับคำค้นหา' : 'No matching documents found'}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-brand/40 hover:shadow-md sm:p-5 md:flex-row md:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {item.fileExt && (
                    <span className="rounded-md bg-dark px-2 py-0.5 font-bold uppercase text-accent">
                      {item.fileExt}
                    </span>
                  )}
                  {item.subCategory && (
                    <span className="rounded-full bg-tint px-2.5 py-0.5 font-semibold text-brand">
                      {item.subCategory}
                    </span>
                  )}
                  {item.dateLabel && <span className="text-muted">{item.dateLabel}</span>}
                  {item.fileSize && <span className="text-muted">· {item.fileSize}</span>}
                </div>

                <h3 className="mt-2 font-heading text-base font-bold leading-snug text-ink sm:text-lg">
                  {item.title}
                </h3>

                {item.description && (
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {item.fileUrl && item.isPdf && (
                  <InteractivePdfTrigger
                    pdfUrl={item.fileUrl}
                    title={item.title}
                    locale={locale}
                    ariaLabel={`${readLabel} ${item.title}`}
                    className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-amber-400 px-4 text-sm font-bold text-slate-950 shadow-sm transition hover:brightness-105 md:flex-initial"
                  >
                    <span>{readLabel}</span>
                  </InteractivePdfTrigger>
                )}

                {item.fileUrl && (
                  <a
                    href={item.fileUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-brand px-4 text-sm font-semibold text-white no-underline shadow-sm transition hover:brightness-110 md:flex-initial"
                  >
                    <span>{downloadLabel}</span>
                  </a>
                )}

                {item.externalUrl && (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-brand bg-surface px-4 text-sm font-semibold text-brand no-underline transition hover:bg-brand hover:text-white md:flex-initial"
                  >
                    <span>{openLinkLabel}</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}