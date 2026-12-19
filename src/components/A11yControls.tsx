'use client'
import React, { useEffect, useState } from 'react'

type Prefs = { fs: 'sm' | 'md' | 'lg'; hc: boolean }
const KEY = 'afrims-prefs'

function apply(p: Prefs) {
  const el = document.documentElement
  el.classList.remove('fs-sm', 'fs-lg')
  if (p.fs === 'sm') el.classList.add('fs-sm')
  if (p.fs === 'lg') el.classList.add('fs-lg')
  el.classList.toggle('hc', p.hc)
}

/** ปรับขนาดตัวอักษร/สีตัดกันสูง — บันทึกใน localStorage และใช้ซ้ำทุกหน้า (ค่าเริ่มต้นถูกตั้งก่อนวาดหน้าโดยสคริปต์ใน layout) */
export function A11yControls({ labels }: { labels: { group: string; smaller: string; normal: string; larger: string; contrast: string } }) {
  const [prefs, setPrefs] = useState<Prefs>({ fs: 'md', hc: false })

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setPrefs({ fs: 'md', hc: false, ...JSON.parse(raw) })
    } catch {}
  }, [])

  const update = (next: Prefs) => {
    setPrefs(next)
    apply(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {}
  }

  const g = /[\u0E00-\u0E7F]/.test(labels.normal) ? 'ก' : 'A'
  const btn =
    'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-line bg-surface px-2 text-sm font-semibold text-ink hover:bg-page aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-brand-fg'

  return (
    <div role="group" aria-label={labels.group} className="flex items-center gap-1.5">
      <button type="button" className={btn} title={labels.smaller} aria-pressed={prefs.fs === 'sm'} aria-label={labels.smaller} onClick={() => update({ ...prefs, fs: 'sm' })}>
        <span aria-hidden="true" className="text-xs leading-none">{g}-</span>
      </button>
      <button type="button" className={btn} title={labels.normal} aria-pressed={prefs.fs === 'md'} aria-label={labels.normal} onClick={() => update({ ...prefs, fs: 'md' })}>
        <span aria-hidden="true" className="text-sm leading-none">{g}</span>
      </button>
      <button type="button" className={btn} title={labels.larger} aria-pressed={prefs.fs === 'lg'} aria-label={labels.larger} onClick={() => update({ ...prefs, fs: 'lg' })}>
        <span aria-hidden="true" className="text-base font-bold leading-none">{g}+</span>
      </button>
      <button type="button" className={`${btn} gap-1.5`} title={labels.contrast} aria-pressed={prefs.hc} onClick={() => update({ ...prefs, hc: !prefs.hc })}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 3v18" fill="currentColor" /><path d="M12 3a9 9 0 010 18z" fill="currentColor" /></svg>
        <span className="hidden sm:inline">{labels.contrast}</span>
      </button>
    </div>
  )
}
