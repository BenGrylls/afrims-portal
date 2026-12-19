import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Locale } from './i18n'

export const getPayloadClient = cache(async () => getPayload({ config }))

export const getSettings = cache(async (locale: Locale): Promise<any> => {
  try {
    const payload = await getPayloadClient()
    return await payload.findGlobal({ slug: 'site-settings', locale, depth: 1 })
  } catch {
    return {}
  }
})

export const getHomeSettings = cache(async (locale: Locale): Promise<any> => {
  try {
    const payload = await getPayloadClient()
    return await payload.findGlobal({ slug: 'home-settings' as any, locale, depth: 2 })
  } catch {
    return {}
  }
})
/** คืนอ็อบเจ็กต์ media ถ้า relation ถูก populate แล้ว (ไม่ใช่แค่ id) */
export function mediaOf(v: any): { url?: string; alt?: string; mimeType?: string; filesize?: number; filename?: string; id?: any } | null {
  return v && typeof v === 'object' ? v : null
}

/** ตรวจว่าหน้าต่างวันสำคัญ/โหมดไว้อาลัยอยู่ในช่วงวันที่ที่ตั้งไว้หรือไม่ (ตัดสินฝั่งเซิร์ฟเวอร์) */
export function splashWindowActive(splash: any, now = new Date()): boolean {
  if (!splash) return false
  if (splash.startDate && new Date(splash.startDate) > now) return false
  if (splash.endDate) {
    const end = new Date(splash.endDate)
    end.setHours(23, 59, 59, 999)
    if (now > end) return false
  }
  return true
}

export function isMourning(settings: any): boolean {
  const s = settings?.splashModal
  return Boolean(s?.enableSiteGrayscale) && splashWindowActive(s)
}

export function isSafeHttpUrl(u?: string | null): boolean {
  return !!u && /^https?:\/\//i.test(u)
}
