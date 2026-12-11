import React from 'react'
import Link from 'next/link'
import { Logo } from './Logo'
import { getPayloadClient, getSettings, mediaOf } from '@/lib/data'
import { t, type Locale } from '@/lib/i18n'
import { contactOf } from '@/lib/site'

/** เบอร์โทรเป็นลิงก์กดโทรได้ เฉพาะเมื่อข้อความก่อนเครื่องหมาย | เป็นเบอร์ที่อ่านได้ชัดเจน (กัน CMS ใส่รูปแบบอื่น) */
function telHref(phone: string): string | null {
  const first = phone.split('|')[0]
  const digits = first.replace(/\D/g, '')
  if (digits.length < 9 || digits.length > 12) return null
  if (digits.startsWith('66')) return `tel:+${digits}`
  if (digits.startsWith('0')) return `tel:+66${digits.slice(1)}`
  return null
}

export async function SiteFooter({ locale }: { locale: Locale }) {
  const settings = await getSettings(locale)
  const c = contactOf(settings, locale)
  const logo = mediaOf(settings?.logo)

  let links: any[] = []
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({ collection: 'external-links', sort: 'sortOrder', limit: 8, locale, depth: 0 })
    links = res.docs
  } catch {}

  const p = (path: string) => `/${locale}${path}`
  const quick = [
    { href: p('/labs/infectious'), label: t(locale, 'labs') },
    { href: p('/procurement'), label: t(locale, 'procurement') },
    { href: p('/news'), label: t(locale, 'news') },
    { href: p('/reports'), label: t(locale, 'reports') },
    { href: p('/calendar'), label: t(locale, 'calendar') },
    { href: p('/contact'), label: t(locale, 'contact') },
  ]
  const tel = telHref(c.phone)
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`
  const linkCls = 'inline-flex min-h-[40px] items-center text-dark-fg underline-offset-4 hover:underline'

  return (
    <footer className="on-dark mt-6 bg-dark text-dark-fg">
      <div className="container-site grid gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <Logo url={logo?.url} alt={t(locale, 'logoAlt')} size={56} />
            <div>
              <p className="font-heading text-lg font-bold leading-tight">{t(locale, 'siteName')}</p>
              <p className="text-[0.9375rem] text-dark-muted">{t(locale, 'siteNameEn')}</p>
            </div>
          </div>
          <address className="mt-6 max-w-sm text-[1rem] not-italic leading-relaxed text-dark-muted">
            {c.address}
          </address>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-heading font-medium text-accent underline-offset-4 hover:underline">
            {t(locale, 'viewMap')} <span aria-hidden="true">↗</span>
            <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
          </a>
        </div>

        <div className="md:col-span-4">
          <h2 className="font-heading text-lg font-bold text-dark-fg">{t(locale, 'contactUs')}</h2>
          <dl className="mt-4 space-y-4 text-[1rem]">
            <div>
              <dt className="text-[0.9375rem] text-dark-muted">{t(locale, 'phone')}</dt>
              <dd>{tel ? <a href={tel} className="text-dark-fg underline underline-offset-4">{c.phone}</a> : c.phone}</dd>
            </div>
            <div>
              <dt className="text-[0.9375rem] text-dark-muted">{t(locale, 'email')}</dt>
              <dd><a href={`mailto:${c.email}`} className="break-all text-dark-fg underline underline-offset-4">{c.email}</a></dd>
            </div>
            <div>
              <dt className="text-[0.9375rem] text-dark-muted">{t(locale, 'officeHours')}</dt>
              <dd>{c.officeHours}</dd>
            </div>
          </dl>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-heading text-lg font-bold text-dark-fg">{t(locale, 'quickLinks')}</h2>
          <ul className="mt-3">
            {quick.map((q) => (
              <li key={q.href}><Link href={q.href} className={linkCls}>{q.label}</Link></li>
            ))}
          </ul>
          {links.length > 0 && (
            <>
              <h2 className="mt-6 font-heading text-lg font-bold text-dark-fg">{t(locale, 'relatedLinks')}</h2>
              <ul className="mt-3">
                {links.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      {l.label}&nbsp;<span aria-hidden="true">↗</span><span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="container-site flex flex-wrap items-center justify-between gap-3 py-4 text-[0.9375rem] text-dark-muted">
          <p>© {new Date().getFullYear() + (locale === 'th' ? 543 : 0)} {t(locale, 'siteName')} — {t(locale, 'copyright')}</p>
          <Link href="/admin" className="inline-flex min-h-[40px] items-center text-dark-muted underline-offset-4 hover:text-dark-fg hover:underline">{t(locale, 'staffLogin')}</Link>
        </div>
      </div>
    </footer>
  )
}
