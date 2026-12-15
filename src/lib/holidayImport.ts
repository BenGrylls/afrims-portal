import type { PayloadHandler } from 'payload'
import { hasModulePermission } from './rbac'
import { parseHolidayFile } from './holidays'

/**
 * POST /api/calendar-events/import-holidays
 * body: { text: string, filename?: string, confirm?: boolean }
 * - confirm = false → ตรวจไฟล์และแสดงตัวอย่าง (ยังไม่บันทึก)
 * - confirm = true  → สร้างวันหยุดที่ยังไม่มีในวันนั้น (วันที่ซ้ำจะข้าม ไม่ทับของเดิม)
 */
export const importHolidaysHandler: PayloadHandler = async (req) => {
  const allowed = hasModulePermission('calendar')({ req } as any)
  if (!req.user || !allowed) return Response.json({ error: 'ไม่มีสิทธิ์นำเข้า (ต้องมีสิทธิ์เมนูปฏิทินกิจกรรม)' }, { status: 403 })

  let body: any
  try {
    body = await (req as any).json()
  } catch {
    return Response.json({ error: 'ข้อมูลที่ส่งมาไม่ถูกต้อง' }, { status: 400 })
  }
  const text = typeof body?.text === 'string' ? body.text : ''
  if (!text || text.length > 1_000_000) return Response.json({ error: 'ไฟล์ว่างหรือใหญ่เกิน 1 MB' }, { status: 400 })
  if (text.includes('\uFFFD')) return Response.json({ error: 'อ่านตัวอักษรไทยไม่ได้ — ให้บันทึกไฟล์เป็น "CSV UTF-8" แล้วลองใหม่' }, { status: 400 })

  const { rows, errors } = parseHolidayFile(text, String(body?.filename || ''))
  const payload = req.payload

  // หาวันที่ที่มีวันหยุดอยู่แล้ว (เทียบตามวันเวลาไทย)
  const days = rows.map((r) => r.day).sort()
  const existing = new Set<string>()
  if (days.length) {
    const found = await payload.find({
      collection: 'calendar-events',
      where: { and: [{ eventType: { equals: 'public_holiday' } }, { eventDate: { greater_than_equal: `${days[0]}T00:00:00+07:00` } }, { eventDate: { less_than: `${days[days.length - 1]}T23:59:59+07:00` } }] },
      limit: 1000,
      depth: 0,
      pagination: false,
    })
    for (const d of found.docs as any[]) existing.add(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date(d.eventDate)))
  }
  const seen = new Set<string>()
  const preview = rows.map((r) => {
    const dup = existing.has(r.day) || seen.has(r.day)
    seen.add(r.day)
    return { ...r, status: dup ? 'duplicate' : 'new' }
  })

  if (!body?.confirm) {
    return Response.json({ preview, errors, newCount: preview.filter((p) => p.status === 'new').length })
  }

  let created = 0
  const failed: string[] = []
  for (const r of preview.filter((p) => p.status === 'new')) {
    try {
      const doc: any = await payload.create({
        collection: 'calendar-events',
        data: { title: r.title, eventDate: `${r.day}T12:00:00+07:00`, eventType: 'public_holiday' },
        locale: 'th',
        req,
        user: req.user,
        overrideAccess: false,
      })
      if (r.titleEn) await payload.update({ collection: 'calendar-events', id: doc.id, data: { title: r.titleEn }, locale: 'en', req, user: req.user, overrideAccess: false })
      created++
    } catch (e: any) {
      failed.push(`${r.day}: ${e?.message || 'บันทึกไม่ได้'}`)
    }
  }
  return Response.json({ created, skipped: preview.length - preview.filter((p) => p.status === 'new').length, errors: [...errors, ...failed] })
}
