/**
 * ตัวช่วยแผนที่ Google Maps — ให้เจ้าหน้าที่วาง “โค้ดฝังแผนที่” (<iframe …>) หรือลิงก์ฝังที่คัดลอกมาได้เลย
 * ระบบดึงเฉพาะลิงก์ที่ปลอดภัย (https://www.google.com/maps/embed…) ไปใช้ ไม่ฝังโค้ด HTML ใด ๆ ตามที่วาง
 */
export function extractMapEmbedSrc(input?: string | null): string | null {
  if (!input) return null
  let raw = String(input).trim()
  if (!raw) return null
  const m = raw.match(/src\s*=\s*["']([^"']+)["']/i)
  if (m) raw = m[1]
  raw = raw.replace(/&amp;/g, '&')
  try {
    const u = new URL(raw)
    const okHost = u.hostname === 'www.google.com' || u.hostname === 'google.com'
    if (u.protocol === 'https:' && okHost && u.pathname.startsWith('/maps/embed')) return u.toString()
  } catch {}
  return null
}

export const MAP_EMBED_HELP =
  'วิธีได้โค้ด: เปิด Google Maps → ค้นหาสถานที่ → กด “แชร์” → แท็บ “ฝังแผนที่” → กด “คัดลอก HTML” แล้ววางที่นี่ (ระบบจะดึงเฉพาะลิงก์แผนที่ไปใช้)'

export function validateMapEmbed(val?: string | null): true | string {
  if (!val || !val.trim()) return true
  return extractMapEmbedSrc(val)
    ? true
    : 'ต้องเป็นโค้ดฝังแผนที่จาก Google Maps (ขึ้นต้นด้วย <iframe src="https://www.google.com/maps/embed…") หรือลิงก์ https://www.google.com/maps/embed…'
}

const SHARE_HOSTS = ['maps.app.goo.gl', 'goo.gl', 'www.google.com', 'google.com', 'maps.google.com']

export function validateMapLink(val?: string | null): true | string {
  if (!val || !val.trim()) return true
  try {
    const u = new URL(val.trim())
    if (u.protocol === 'https:' && SHARE_HOSTS.includes(u.hostname)) return true
  } catch {}
  return 'ต้องเป็นลิงก์ Google Maps ที่ขึ้นต้นด้วย https:// (เช่น https://maps.app.goo.gl/…)'
}

export function mapLinkFor(settingsLink: string | null | undefined, address: string): string {
  if (settingsLink && validateMapLink(settingsLink) === true) return settingsLink.trim()
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}
