const GLOSSARY: Record<string, string> = {
  'กองอำนวยการ': 'Administrative Division',
  'กองวิจัย': 'Research Division',
  'กองวิเคราะห์': 'Analysis Division',
  'หน่วยงานอื่น ๆ': 'Other Units',
  'หน่วยงานอื่นๆ': 'Other Units',
}

export async function translateThToEn(text?: string | null): Promise<string | null> {
  const clean = (text || '').trim()
  if (!clean) return null

  if (GLOSSARY[clean]) return GLOSSARY[clean]

  // ถ้าข้อความเป็นภาษาอังกฤษล้วนอยู่แล้ว ไม่ต้องแปลซ้ำ
  if (!/[\u0E00-\u0E7F]/.test(clean)) return clean

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=en&dt=t&q=${encodeURIComponent(clean)}`
    const res = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    })
    if (!res.ok) return null
    const json: any = await res.json()
    if (!Array.isArray(json?.[0])) return null
    const translated = json[0].map((part: any) => (Array.isArray(part) ? part[0] : '')).join('').trim()
    return translated || null
  } catch {
    return null
  }
}