/**
 * วันหยุดราชการ — (1) วันที่คงที่ทุกปี สร้างให้อัตโนมัติ  (2) ตัวอ่านไฟล์ CSV/ICS สำหรับนำเข้าวันที่เหลือ
 * ไม่พึ่งไลบรารีภายนอก
 *
 * หมายเหตุ: รายการ FIXED_HOLIDAYS เป็นวันที่คงที่ตามประกาศ ควรตรวจกับประกาศ ครม. ทุกปี
 * วันที่ขึ้นกับปฏิทินจันทรคติ (มาฆบูชา วิสาขบูชา อาสาฬหบูชา เข้าพรรษา) และวันหยุดชดเชย/วันหยุดพิเศษ
 * ไม่ได้อยู่ในรายการนี้ ต้องนำเข้าจากประกาศ
 */
export interface FixedHoliday { m: number; d: number; th: string; en: string }

export const FIXED_HOLIDAYS: FixedHoliday[] = [
  { m: 1, d: 1, th: 'วันขึ้นปีใหม่', en: "New Year's Day" },
  { m: 4, d: 6, th: 'วันจักรี', en: 'Chakri Memorial Day' },
  { m: 4, d: 13, th: 'วันสงกรานต์', en: 'Songkran Festival' },
  { m: 4, d: 14, th: 'วันสงกรานต์', en: 'Songkran Festival' },
  { m: 4, d: 15, th: 'วันสงกรานต์', en: 'Songkran Festival' },
  { m: 5, d: 4, th: 'วันฉัตรมงคล', en: 'Coronation Day' },
  { m: 6, d: 3, th: 'วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าฯ พระบรมราชินี', en: "H.M. the Queen's Birthday" },
  { m: 7, d: 28, th: 'วันเฉลิมพระชนมพรรษา พระบาทสมเด็จพระเจ้าอยู่หัว', en: "H.M. the King's Birthday" },
  { m: 8, d: 12, th: 'วันเฉลิมพระชนมพรรษา สมเด็จพระพันปีหลวง / วันแม่แห่งชาติ', en: "H.M. the Queen Mother's Birthday / Mother's Day" },
  { m: 10, d: 13, th: 'วันนวมินทรมหาราช', en: 'King Bhumibol Adulyadej Memorial Day' },
  { m: 10, d: 23, th: 'วันปิยมหาราช', en: 'Chulalongkorn Day' },
  { m: 12, d: 5, th: 'วันพ่อแห่งชาติ', en: "Father's Day" },
  { m: 12, d: 10, th: 'วันรัฐธรรมนูญ', en: 'Constitution Day' },
  { m: 12, d: 31, th: 'วันสิ้นปี', en: "New Year's Eve" },
]

const pad = (n: number) => String(n).padStart(2, '0')

export interface FixedItem { day: string; title: string }

/** วันหยุดคงที่ที่ตกในช่วง [fromDay, toDay) รูปแบบ YYYY-MM-DD */
export function fixedHolidaysInRange(fromDay: string, toDay: string, locale: string): FixedItem[] {
  const y0 = Number(fromDay.slice(0, 4))
  const y1 = Number(toDay.slice(0, 4))
  const out: FixedItem[] = []
  for (let y = y0; y <= y1; y++) {
    for (const h of FIXED_HOLIDAYS) {
      const day = `${y}-${pad(h.m)}-${pad(h.d)}`
      if (day >= fromDay && day < toDay) out.push({ day, title: locale === 'en' ? h.en : h.th })
    }
  }
  return out.sort((a, b) => (a.day < b.day ? -1 : 1))
}

// ───────────────────────── นำเข้าไฟล์ ─────────────────────────

export interface ImportRow { day: string; title: string; titleEn?: string }
export interface ParseResult { rows: ImportRow[]; errors: string[] }

const isValidDay = (y: number, m: number, d: number) => {
  if (y < 2000 || y > 2200 || m < 1 || m > 12 || d < 1) return false
  return d <= new Date(Date.UTC(y, m, 0)).getUTCDate()
}

/** รองรับ YYYY-MM-DD, YYYY/MM/DD, DD/MM/YYYY, D-M-YYYY และปี พ.ศ. (ปี ≥ 2400 ลบ 543) */
export function parseDateCell(raw: string): string | null {
  const s = raw.trim().replace(/[.]/g, '/')
  let y: number, m: number, d: number
  let mm = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/)
  if (mm) { y = +mm[1]; m = +mm[2]; d = +mm[3] }
  else if ((mm = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/))) { d = +mm[1]; m = +mm[2]; y = +mm[3] }
  else return null
  if (y >= 2400) y -= 543
  return isValidDay(y, m, d) ? `${y}-${pad(m)}-${pad(d)}` : null
}

function splitCsvLine(line: string, delim: string): string[] {
  const cells: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ }
      else if (c === '"') q = false
      else cur += c
    } else if (c === '"') q = true
    else if (c === delim) { cells.push(cur); cur = '' }
    else cur += c
  }
  cells.push(cur)
  return cells.map((x) => x.trim())
}

/** CSV: คอลัมน์ 1 = วันที่, 2 = ชื่อภาษาไทย, 3 = ชื่อภาษาอังกฤษ (ไม่บังคับ); แถวหัวตาราง (ถ้ามี) ข้ามให้ */
export function parseCsv(text: string): ParseResult {
  const body = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const lines = body.split('\n').filter((l) => l.trim() !== '')
  const rows: ImportRow[] = []
  const errors: string[] = []
  if (!lines.length) return { rows, errors: ['ไฟล์ว่างเปล่า'] }
  const first = lines[0]
  const delim = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0]
  lines.forEach((line, i) => {
    const c = splitCsvLine(line, delim)
    const day = parseDateCell(c[0] || '')
    if (!day) {
      if (i === 0) return // แถวหัวตาราง
      errors.push(`บรรทัด ${i + 1}: อ่านวันที่ไม่ได้ ("${(c[0] || '').slice(0, 30)}")`)
      return
    }
    const title = (c[1] || '').trim()
    if (!title) { errors.push(`บรรทัด ${i + 1}: ไม่มีชื่อวันหยุด`); return }
    if (title.length > 200) { errors.push(`บรรทัด ${i + 1}: ชื่อยาวเกิน 200 ตัวอักษร`); return }
    rows.push({ day, title, titleEn: (c[2] || '').trim().slice(0, 200) || undefined })
  })
  return { rows, errors }
}

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10)

/** ICS (.ics): อ่าน VEVENT → DTSTART/DTEND/SUMMARY; กิจกรรมหลายวัน (DTEND ไม่รวมวันสุดท้าย) แยกเป็นรายวัน */
export function parseIcs(text: string): ParseResult {
  const unfolded = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '')
  const rows: ImportRow[] = []
  const errors: string[] = []
  const blocks = unfolded.split('BEGIN:VEVENT').slice(1)
  if (!blocks.length) return { rows, errors: ['ไม่พบรายการ (VEVENT) ในไฟล์ .ics'] }
  const unescape = (v: string) => v.replace(/\\n/gi, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\').trim()
  blocks.forEach((blk, i) => {
    const ev = blk.split('END:VEVENT')[0]
    const get = (name: string) => {
      const m = ev.match(new RegExp(`^${name}([;:][^\\n]*)$`, 'mi'))
      return m ? m[1] : null
    }
    const toDay = (prop: string | null): string | null => {
      if (!prop) return null
      const val = prop.split(':').pop() || ''
      const m = val.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/)
      if (!m) return null
      let day = `${m[1]}-${m[2]}-${m[3]}`
      if (m[7] === 'Z') day = new Date(Date.parse(`${day}T${m[4]}:${m[5]}:${m[6]}Z`) + 7 * 3600000).toISOString().slice(0, 10) // เวลาไทย
      return isValidDay(+day.slice(0, 4), +day.slice(5, 7), +day.slice(8)) ? day : null
    }
    const start = toDay(get('DTSTART'))
    const sum = get('SUMMARY')
    const title = sum ? unescape(sum.replace(/^[^:]*:/, '')) : ''
    if (!start) { errors.push(`รายการที่ ${i + 1}: อ่านวันที่ไม่ได้`); return }
    if (!title) { errors.push(`รายการที่ ${i + 1}: ไม่มีชื่อ (SUMMARY)`); return }
    const endExclusive = toDay(get('DTEND'))
    let last = start
    if (endExclusive && endExclusive > start) last = addDays(endExclusive, -1)
    for (let d = start, n = 0; d <= last && n < 31; d = addDays(d, 1), n++) rows.push({ day: d, title: title.slice(0, 200) })
  })
  return { rows, errors }
}

export function parseHolidayFile(text: string, filename = ''): ParseResult {
  const isIcs = /\.ics$/i.test(filename) || /BEGIN:VCALENDAR/i.test(text.slice(0, 500))
  const res = isIcs ? parseIcs(text) : parseCsv(text)
  if (res.rows.length > 500) return { rows: [], errors: ['ไฟล์มีรายการเกิน 500 แถว — แยกนำเข้าทีละปี'] }
  return res
}
