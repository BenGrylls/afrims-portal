'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

/** สลับภาษาด้วยลิงก์จริง (/th ⇄ /en) คงหน้าปัจจุบันไว้ — เนื้อหาจาก CMS โหลดตามภาษาฝั่งเซิร์ฟเวอร์ */
export function LangSwitch({ locale, label }: { locale: 'th' | 'en'; label: string }) {
  const pathname = usePathname() || `/${locale}`
  const rest = pathname.replace(/^\/(th|en)(?=\/|$)/, '')
  const item = (l: 'th' | 'en', text: string, name: string) => {
    const active = l === locale
    return (
      <Link
        href={`/${l}${rest}`}
        hrefLang={l}
        lang={l}
        aria-current={active ? 'true' : undefined}
        aria-label={name}
        className={`inline-flex h-10 min-w-11 items-center justify-center rounded-lg border px-2.5 text-sm font-semibold no-underline ${
          active ? 'border-brand bg-brand text-brand-fg' : 'border-line bg-surface text-ink hover:bg-page'
        }`}
      >
        {text}
      </Link>
    )
  }
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1.5">
      {item('th', 'TH', 'ภาษาไทย')}
      {item('en', 'EN', 'English')}
    </div>
  )
}
