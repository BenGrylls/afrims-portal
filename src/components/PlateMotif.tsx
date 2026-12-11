import React from 'react'

/**
 * ลวดลายถาดเพาะเชื้อ 96 หลุม (microplate) — แถวที่ 4 เป็น "ชุดความเจือจางต่อเนื่อง" (serial dilution)
 * ที่จางลงทีละหลุม และมีหลุมสีทอง 2 หลุมแทน "ผลบวก" เป็นอัตลักษณ์ของห้องปฏิบัติการ
 * ตกแต่งเท่านั้น (aria-hidden) และถูกซ่อนเมื่อเปิดโหมดสีตัดกันสูง
 */
const COLS = 12
const ROWS = 8
const GAP = 34
const GOLD = new Set(['5-8', '1-3'])

export function PlateMotif({ tone = 'dark', className = '' }: { tone?: 'dark' | 'light'; className?: string }) {
  const wells: React.ReactNode[] = []
  const ring = tone === 'dark' ? 'rgb(255 255 255 / 0.16)' : 'rgb(var(--c-brand) / 0.18)'
  const fill = tone === 'dark' ? '255 255 255' : 'var(--c-brand)'
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx = 17 + c * GAP
      const cy = 17 + r * GAP
      const key = `${r}-${c}`
      let f: string | null = null
      let o = 0
      if (GOLD.has(key)) { f = 'var(--c-accent)'; o = 0.95 }
      else if (r === 3) { f = fill; o = Math.max(0.05, 0.5 - c * 0.04) }
      wells.push(
        <circle key={key} cx={cx} cy={cy} r={12} fill={f ? `rgb(${f} / ${o})` : 'none'} stroke={ring} strokeWidth={1.5} />,
      )
    }
  }
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${COLS * GAP} ${ROWS * GAP}`} className={`plate ${className}`}>
      {wells}
    </svg>
  )
}

/**
 * แถวหลุมเพาะเชื้อเรียงตามขอบล่างของ Hero (ครึ่งหลุมโผล่พ้นขอบ) จางลงจากซ้ายไปขวา
 * และมีหลุมสีทองหนึ่งหลุมเป็นจุดเน้น — ตกแต่งเท่านั้น
 */
export function PlateRow({ className = '' }: { className?: string }) {
  const n = 48
  const gap = 34
  const wells: React.ReactNode[] = []
  for (let i = 0; i < n; i++) {
    const o = Math.max(0, 0.42 - i * 0.0095)
    const gold = i === 5
    wells.push(
      <circle
        key={i}
        cx={17 + i * gap}
        cy={14}
        r={12}
        fill={gold ? 'rgb(var(--c-accent) / 0.95)' : `rgb(255 255 255 / ${(o * 0.5).toFixed(3)})`}
        stroke={`rgb(255 255 255 / ${Math.max(0.05, 0.3 - i * 0.005).toFixed(3)})`}
        strokeWidth={1.5}
      />,
    )
  }
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${n * gap} 28`} preserveAspectRatio="xMinYMid slice" className={`plate ${className}`}>
      {wells}
    </svg>
  )
}
