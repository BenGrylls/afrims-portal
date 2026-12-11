import React from 'react'
import Link from 'next/link'
import { t, type Locale } from '@/lib/i18n'

/** แบ่งหน้าด้วยลิงก์จริง (ทำงานได้โดยไม่ต้องใช้ JavaScript) */
export function Pagination({
  locale,
  basePath,
  query,
  page,
  totalPages,
}: {
  locale: Locale
  basePath: string
  query: Record<string, string | undefined>
  page: number
  totalPages: number
}) {
  if (totalPages <= 1) return null
  const href = (n: number) => {
    const sp = new URLSearchParams()
    for (const [k, v] of Object.entries(query)) if (v) sp.set(k, v)
    if (n > 1) sp.set('page', String(n))
    const qs = sp.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }
  return (
    <nav aria-label={t(locale, 'page')} className="mt-8 flex flex-wrap items-center justify-center gap-3">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="btn btn-outline btn-sm">← {t(locale, 'prev')}</Link>
      ) : (
        <span className="btn btn-outline btn-sm pointer-events-none opacity-40" aria-hidden="true">← {t(locale, 'prev')}</span>
      )}
      <span className="px-2 text-[0.95rem]" aria-current="page">{t(locale, 'page')} {page} {t(locale, 'of')} {totalPages}</span>
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className="btn btn-outline btn-sm">{t(locale, 'next')} →</Link>
      ) : (
        <span className="btn btn-outline btn-sm pointer-events-none opacity-40" aria-hidden="true">{t(locale, 'next')} →</span>
      )}
    </nav>
  )
}
