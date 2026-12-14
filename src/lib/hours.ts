import type { Locale } from './i18n'

/** วันในสัปดาห์ — ใช้เป็นตัวเลือกในหลังบ้าน และจัดรูปแบบข้อความแสดงบนเว็บ */
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
export type DayKey = (typeof DAYS)[number]

const DAY_NAMES: Record<Locale, Record<DayKey, string>> = {
  th: { mon: 'จันทร์', tue: 'อังคาร', wed: 'พุธ', thu: 'พฤหัสบดี', fri: 'ศุกร์', sat: 'เสาร์', sun: 'อาทิตย์' },
  en: { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' },
}

export const DAY_OPTIONS = DAYS.map((d) => ({ label: `วัน${DAY_NAMES.th[d]}`, value: d }))

/** เวลาทุก 30 นาที 00:00–23:30 (เลือกจากรายการ ไม่ต้องพิมพ์) */
export const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const v = `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
  return { label: `${v} น.`, value: v }
})

export interface HoursRule {
  days?: string[] | null
  mode?: 'open' | 'closed' | null
  openTime?: string | null
  closeTime?: string | null
  hasBreak?: boolean | null
  breakStart?: string | null
  breakEnd?: string | null
}

/** รวมวันที่ติดกันเป็นช่วง เช่น จันทร์ – ศุกร์ */
export function formatDays(days: string[], locale: Locale): string {
  const idx = Array.from(new Set(days.map((d) => DAYS.indexOf(d as DayKey)).filter((i) => i >= 0))).sort((a, b) => a - b)
  const names = DAY_NAMES[locale]
  const parts: string[] = []
  let i = 0
  while (i < idx.length) {
    let j = i
    while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++
    parts.push(j > i ? `${names[DAYS[idx[i]]]} – ${names[DAYS[idx[j]]]}` : names[DAYS[idx[i]]])
    i = j + 1
  }
  return parts.join(', ')
}

const time = (v: string, locale: Locale) => (locale === 'th' ? `${v} น.` : v)
const range = (a: string, b: string, locale: Locale) => (locale === 'th' ? `${a} – ${b} น.` : `${a} – ${b}`)

export const DEFAULT_HOURS: HoursRule[] = [{ days: ['mon', 'tue', 'wed', 'thu', 'fri'], mode: 'open', openTime: '08:30', closeTime: '16:30' }]

/** แปลงเงื่อนไขที่เลือกในหลังบ้านเป็นข้อความหลายบรรทัดสำหรับแสดงบนเว็บ */
export function formatHours(rules: HoursRule[] | null | undefined, closedOnHolidays: boolean | null | undefined, locale: Locale): string[] {
  const list = rules && rules.length ? rules : DEFAULT_HOURS
  const lines: string[] = []
  for (const r of list) {
    if (!r.days || r.days.length === 0) continue
    const days = formatDays(r.days, locale)
    if (!days) continue
    if (r.mode === 'closed') {
      lines.push(`${days} ${locale === 'th' ? 'ปิดทำการ' : 'Closed'}`)
      continue
    }
    if (!r.openTime || !r.closeTime) continue
    let line = `${days} ${range(r.openTime, r.closeTime, locale)}`
    if (r.hasBreak && r.breakStart && r.breakEnd) {
      line += locale === 'th' ? ` (พักเที่ยง ${range(r.breakStart, r.breakEnd, locale)})` : ` (break ${range(r.breakStart, r.breakEnd, locale)})`
    }
    lines.push(line)
  }
  if (closedOnHolidays !== false && lines.length) lines.push(locale === 'th' ? 'เว้นวันหยุดราชการ' : 'Closed on public holidays')
  return lines
}

export { time as formatTime }
