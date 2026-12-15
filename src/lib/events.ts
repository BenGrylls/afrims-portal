import { dayKey } from './i18n'
import { fixedHolidaysInRange } from './holidays'

/** รายการในปฏิทินแบบรวม: กิจกรรมที่สร้างในปฏิทิน + ข่าวที่มี "วันที่จัดกิจกรรม" (ดึงอัตโนมัติ) */
export interface CalItem {
  key: string
  title: string
  start: string // ISO
  end?: string | null // ISO (กิจกรรมหลายวัน)
  type: 'public_holiday' | 'institute_event' | 'news'
  description?: string | null
  externalUrl?: string | null
  newsId?: number | string
}

const toItems = (events: any[], news: any[]): CalItem[] => [
  ...events.map((e) => ({
    key: `e${e.id}`,
    title: e.title,
    start: e.eventDate,
    type: (e.eventType === 'public_holiday' ? 'public_holiday' : 'institute_event') as CalItem['type'],
    description: e.description,
    externalUrl: e.externalUrl,
  })),
  ...news
    .filter((n) => n.eventDate)
    .map((n) => ({ key: `n${n.id}`, title: n.title, start: n.eventDate, end: n.eventEndDate, type: 'news' as const, newsId: n.id })),
]
/** เติมวันหยุดคงที่ที่ระบบสร้างให้ โดยข้ามวันที่ที่แอดมินใส่วันหยุดไว้เองแล้ว (ใช้ชื่อของแอดมินแทน) */
function withFixedHolidays(items: CalItem[], fromDay: string, toDay: string, locale: string): CalItem[] {
  const have = new Set(items.filter((i) => i.type === 'public_holiday').map((i) => dayKey(i.start)))
  const extra = fixedHolidaysInRange(fromDay, toDay, locale)
    .filter((h) => !have.has(h.day))
    .map((h) => ({ key: `fx-${h.day}`, title: h.title, start: `${h.day}T12:00:00+07:00`, type: 'public_holiday' as const }))
  return [...items, ...extra]
}

const byStart = (a: CalItem, b: CalItem) => (dayKey(a.start) < dayKey(b.start) ? -1 : dayKey(a.start) > dayKey(b.start) ? 1 : 0)

async function safe(fn: () => Promise<any>): Promise<any[]> {
  try {
    return (await fn()).docs
  } catch {
    return []
  }
}

/** รายการที่ตกในช่วงวัน [fromDay, toDay) รูปแบบ YYYY-MM-DD — กิจกรรมหลายวันที่คาบเกี่ยวช่วงก็แสดง */
export async function loadRange(payload: any, locale: string, fromDay: string, toDay: string): Promise<CalItem[]> {
  const from = `${fromDay}T00:00:00+07:00`
  const to = `${toDay}T00:00:00+07:00`
  const [events, news] = await Promise.all([
    safe(() => payload.find({ collection: 'calendar-events', where: { and: [{ eventDate: { greater_than_equal: from } }, { eventDate: { less_than: to } }] }, sort: 'eventDate', locale, limit: 200, depth: 0 })),
    safe(() =>
      payload.find({
        collection: 'projects-and-reports',
        where: {
          and: [
            { itemType: { equals: 'news' } },
            { eventDate: { less_than: to } },
            { or: [{ eventDate: { greater_than_equal: from } }, { eventEndDate: { greater_than_equal: from } }] },
          ],
        },
        sort: 'eventDate',
        locale,
        limit: 200,
        depth: 0,
      }),
    ),
  ])
  return withFixedHolidays(toItems(events, news), fromDay, toDay, locale).sort(byStart)
}

/** กิจกรรมที่กำลังมาถึง (รวมกิจกรรมที่กำลังจัดอยู่) สำหรับหน้าแรก */
export async function loadUpcoming(payload: any, locale: string, limit: number): Promise<CalItem[]> {
  const from = `${dayKey(new Date())}T00:00:00+07:00`
  const [events, news] = await Promise.all([
    safe(() => payload.find({ collection: 'calendar-events', where: { eventDate: { greater_than_equal: from } }, sort: 'eventDate', locale, limit, depth: 0 })),
    safe(() =>
      payload.find({
        collection: 'projects-and-reports',
        where: { and: [{ itemType: { equals: 'news' } }, { or: [{ eventDate: { greater_than_equal: from } }, { eventEndDate: { greater_than_equal: from } }] }] },
        sort: 'eventDate',
        locale,
        limit,
        depth: 0,
      }),
    ),
  ])
  // หน้าแรกไม่ดึงวันหยุดที่ระบบสร้างอัตโนมัติ (จะกลบกิจกรรมจริง) — ดูได้ในหน้าปฏิทิน
  return toItems(events, news).sort(byStart).slice(0, limit)
}
