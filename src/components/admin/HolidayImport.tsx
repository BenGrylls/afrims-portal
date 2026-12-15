import React from 'react'
import { HolidayImportForm } from './HolidayImportForm'

/** ส่วนบนของหน้ารายการ "ปฏิทินกิจกรรม": แจ้งเตือนวันหยุดปีนี้/ปีหน้า + ฟอร์มนำเข้าไฟล์วันหยุด */
export async function HolidayImport(props: any) {
  const payload = props?.payload
  const now = new Date(Date.now() + 7 * 3600 * 1000)
  const year = now.getUTCFullYear()
  const rows: { y: number; n: number | null }[] = []
  for (const y of [year, year + 1]) {
    let n: number | null = null
    try {
      const r = await payload.count({
        collection: 'calendar-events',
        where: { and: [{ eventType: { equals: 'public_holiday' } }, { eventDate: { greater_than_equal: `${y}-01-01T00:00:00+07:00` } }, { eventDate: { less_than: `${y + 1}-01-01T00:00:00+07:00` } }] },
      })
      n = r.totalDocs
    } catch {}
    rows.push({ y, n })
  }
  const box: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: '14px 16px', marginBottom: 16, background: 'var(--theme-elevation-50)' }
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={box}>
        <strong>วันหยุดราชการในปฏิทิน</strong>
        <p style={{ margin: '6px 0 0' }}>
          ระบบสร้างวันหยุดที่ <strong>วันที่คงที่ทุกปี</strong> ให้เองอัตโนมัติ (เช่น สงกรานต์ วันพ่อ วันรัฐธรรมนูญ) —
          ส่วนที่ต้องนำเข้าเองปีละครั้งคือ <strong>วันหยุดตามปฏิทินจันทรคติ</strong> (มาฆบูชา วิสาขบูชา อาสาฬหบูชา เข้าพรรษา) และ <strong>วันหยุดชดเชย / วันหยุดพิเศษ</strong> ตามประกาศ ครม.
        </p>
        <ul style={{ margin: '10px 0 0', paddingLeft: 20 }}>
          {rows.map((r) => (
            <li key={r.y}>
              ปี พ.ศ. {r.y + 543}:{' '}
              {r.n === null ? 'ตรวจสอบจำนวนไม่ได้' : r.n > 0 ? `✓ นำเข้าแล้ว ${r.n} วัน` : '⚠ ยังไม่ได้นำเข้าวันหยุด (ปฏิทินจะแสดงเฉพาะวันที่คงที่)'}
            </li>
          ))}
        </ul>
      </div>
      <HolidayImportForm />
    </div>
  )
}
