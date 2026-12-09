'use client'
import React, { useState } from 'react'
import Link from 'next/link'

export function AccessibilityBar({ locale }: { locale: 'th' | 'en' }) {
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [highContrast, setHighContrast] = useState(false)

  const changeFont = (size: 'sm' | 'md' | 'lg') => {
    setFontSize(size)
    document.documentElement.classList.remove('font-sm', 'font-md', 'font-lg')
    document.documentElement.classList.add(`font-${size}`)
  }

  const toggleContrast = () => {
    const next = !highContrast
    setHighContrast(next)
    document.body.classList.toggle('high-contrast', next)
  }

  return (
    <div className="border-b border-afrims-gold/35 bg-afrims-dark text-xs text-emerald-50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          <span>
            {locale === 'th'
              ? 'เว็บไซต์หน่วยงานภาครัฐ (.go.th) • มาตรฐาน WCAG 2.1 AA'
              : 'Official Thai Government Portal (.go.th) • WCAG 2.1 AA'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded bg-white/10 p-0.5" role="group" aria-label="ปรับขนาดตัวอักษร">
            {(['sm', 'md', 'lg'] as const).map((sz, idx) => (
              <button
                key={sz}
                type="button"
                onClick={() => changeFont(sz)}
                className={`rounded px-2 py-0.5 font-semibold ${
                  fontSize === sz ? 'bg-afrims-gold text-afrims-dark' : 'text-emerald-50 hover:bg-white/15'
                }`}
              >
                {idx === 0 ? 'ก−' : idx === 1 ? 'ก' : 'ก+'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleContrast}
            className={`rounded px-2.5 py-1 font-semibold ${
              highContrast ? 'bg-yellow-300 text-black' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            {locale === 'th' ? 'สีตัดกันสูง' : 'High Contrast'}
          </button>

          <div className="inline-flex rounded bg-white/10 p-0.5">
            <Link
              href="/th"
              className={`rounded px-2 py-0.5 font-semibold ${locale === 'th' ? 'bg-afrims-gold text-afrims-dark' : ''}`}
            >
              TH
            </Link>
            <Link
              href="/en"
              className={`rounded px-2 py-0.5 font-semibold ${locale === 'en' ? 'bg-afrims-gold text-afrims-dark' : ''}`}
            >
              EN
            </Link>
          </div>

          <Link
            href="/admin"
            className="rounded border border-afrims-gold/60 bg-afrims-gold/20 px-2.5 py-1 font-semibold text-afrims-goldBright hover:bg-afrims-gold/35"
          >
            {locale === 'th' ? 'สำหรับเจ้าหน้าที่ (Admin)' : 'Staff Admin'}
          </Link>
        </div>
      </div>
    </div>
  )
}
