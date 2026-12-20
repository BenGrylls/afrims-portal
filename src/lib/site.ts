import { t, type Locale } from './i18n'
import { formatHours } from './hours'
import { extractMapEmbedSrc, mapLinkFor } from './map'

export const LAB_KEYS = ['infectious', 'health', 'narcotics', 'environment', 'manual'] as const
export type LabKey = (typeof LAB_KEYS)[number]

export const LAB_ICONS: Record<LabKey, string> = {
  infectious: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M12 8a4 4 0 100 8 4 4 0 000-8z',
  health: 'M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z',
  narcotics: 'M9 3h6M10 3v5.4L5.2 16.8A2 2 0 006.9 20h10.2a2 2 0 001.7-3.2L14 8.4V3',
  environment: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  manual: 'M4 19.5A2.5 2.5 0 016.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z',
}

export const PROC_CATS = ['plan', 'tor', 'invitation', 'median_price', 'winner', 'contract'] as const
export const ABOUT_SECTIONS = ['history', 'structure', 'vision', 'culture'] as const
export const DIVISION_SLUGS = ['admin', 'research', 'analysis', 'others'] as const

export const ABOUT_KEY: Record<string, string> = {
  history: 'aboutHistory',
  structure: 'aboutStructure',
  vision: 'aboutVision',
  culture: 'aboutCulture',
}
export const DIV_KEY: Record<string, string> = {
  admin: 'divAdmin',
  research: 'divResearch',
  analysis: 'divAnalysis',
  others: 'divOthers',
}

export interface NavLink { label: string; href: string }
export interface NavGroup { id: string; label: string; href?: string; children?: NavLink[] }

/** โครงสร้างเมนูหลัก — ทุกรายการเป็นลิงก์จริง (มี URL, แชร์ได้, ค้นหาได้) */
export function buildNav(locale: Locale, divisions: { slug: string; title: string }[] = []): NavGroup[] {
  const p = (path: string) => `/${locale}${path}`
  return [
    { id: 'home', label: t(locale, 'home'), href: p('') },
    {
      id: 'about',
      label: t(locale, 'about'),
      children: ABOUT_SECTIONS.map((s) => ({ label: t(locale, ABOUT_KEY[s]), href: p(`/about/${s}`) })),
    },
    {
      id: 'executives',
      label: t(locale, 'executives'),
      children: [
        { label: t(locale, 'execCurrent'), href: p('/executives/current') },
        { label: t(locale, 'execDirectory'), href: p('/executives/directory') },
      ],
    },
    {
      id: 'units',
      label: t(locale, 'units'),
      children: divisions.map((d) => ({ label: d.title, href: p(`/divisions/${d.slug}`) })),
    },
    {
      id: 'labs',
      label: t(locale, 'labs'),
      children: LAB_KEYS.map((k) => ({ label: t(locale, `lab${k}`), href: p(`/labs/${k}`) })),
    },
    {
      id: 'docs',
      label: t(locale, 'newsDocs'),
      children: [
        { label: t(locale, 'news'), href: p('/news') },
        { label: locale === 'th' ? 'โครงการเด่น' : 'Our Projects', href: p('/projects') },
        { label: t(locale, 'reports'), href: p('/reports') },
        { label: t(locale, 'procurement'), href: p('/procurement') },
        { label: locale === 'th' ? 'สื่อประชาสัมพันธ์ / จดหมายข่าว' : 'Newsletters & Media', href: p('/newsletter') },
      ],
    },
    { id: 'calendar', label: t(locale, 'calendar'), href: p('/calendar') },
    { id: 'contact', label: t(locale, 'contact'), href: p('/contact') },
  ]
}

export function contactOf(settings: any, locale: Locale) {
  const c = settings?.contactInfo || {}
  const en = locale === 'en'
  const address: string =
    c.address ||
    (en
      ? '315/6 Rajvithi Road, Thung Phaya Thai, Ratchathewi, Bangkok 10400, Thailand'
      : '315/6 ถนนราชวิถี แขวงทุ่งพญาไท เขตราชเทวี กรุงเทพมหานคร 10400')
  return {
    address,
    phone: (c.phone as string) || '(66-2) 354-5309',
    fax: (c.fax as string) || '0-2644-9880',
    email: (c.email as string) || 'saraban_mod0446.23@rta.mi.th',
    hoursLines: formatHours(c.openingHours, c.closedOnPublicHolidays, locale),
    mapEmbedSrc: extractMapEmbedSrc(c.mapEmbed),
    mapLink: mapLinkFor(c.mapLink, address),
  }
}

export const LAB_KINDS = ['service', 'price', 'procedure', 'video', 'link'] as const
export const LAB_KIND_ICONS: Record<string, string> = {
  service: LAB_ICONS.narcotics,
  price: 'M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  procedure: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  video: 'M6 4l14 8-14 8z',
  link: 'M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
}

/** เบอร์โทรเป็นลิงก์กดโทรได้ เฉพาะเมื่อข้อความก่อนเครื่องหมาย | เป็นเบอร์ที่อ่านได้ชัดเจน */
export function telHref(phone: string): string | null {
  const digits = phone.split('|')[0].replace(/\D/g, '')
  if (digits.length < 9 || digits.length > 12) return null
  if (digits.startsWith('66')) return `tel:+${digits}`
  if (digits.startsWith('0')) return `tel:+66${digits.slice(1)}`
  return null
}

/** แปลงข้อความเบอร์โทรเป็นลิงก์ tel: (รองรับหลายเบอร์คั่นด้วย , หรือ /) */
export function telLinks(value: string): { text: string; href: string | null }[] {
  return value
    .split(/\s*[,;/|]\s*/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((text) => {
      const digits = text.replace(/[^\d+]/g, '')
      const intl = digits.replace(/^\+?66-?/, '').replace(/^0/, '')
      return { text, href: digits.length >= 8 ? `tel:+66${intl}` : null }
    })
}
