/** เลือก URL รูปที่ใช้แสดงจากเอกสาร Media (รองรับขนาดย่อย, ไฟล์ที่ไม่มี mimeType, และ fallback) */
const IMG_EXT = /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?$/i

export function isImageMedia(m: any): boolean {
  if (!m || typeof m !== 'object') return false
  if (typeof m.mimeType === 'string' && m.mimeType.startsWith('image/')) return true
  return IMG_EXT.test(m.url || '') || IMG_EXT.test(m.filename || '')
}

export function imageUrlOf(m: any, preferredSize?: string): string | null {
  if (!isImageMedia(m)) return null
  return (preferredSize && m.sizes?.[preferredSize]?.url) || m.url || m.thumbnailURL || null
}

/** รูปปกของข่าว/รายการ: ใช้รูปใน mediaAttachment ก่อน ถ้าไม่มีใช้รูปแรกของอัลบั้ม */
export function coverUrlOf(item: any): string | null {
  const up = item?.mediaAttachment?.uploadedMedia
  const direct = imageUrlOf(up)
  if (direct) return direct
  const album = Array.isArray(item?.album) ? item.album : []
  for (const a of album) {
    const u = imageUrlOf(a)
    if (u) return u
  }
  return null
}
