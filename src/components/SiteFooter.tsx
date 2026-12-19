import React from 'react'
import Link from 'next/link'
import { Logo } from './Logo'
import { getPayloadClient, getSettings, mediaOf } from '@/lib/data'
import { t, type Locale } from '@/lib/i18n'
import { contactOf, telLinks } from '@/lib/site'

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
    { href: p('/newsletter'), label: locale === 'th' ? 'สื่อประชาสัมพันธ์ / จดหมายข่าว' : 'Newsletters & Media' },
    { href: p('/calendar'), label: t(locale, 'calendar') },
    { href: p('/contact'), label: t(locale, 'contact') },
  ]

  const mapUrl = c.mapLink
  const linkCls = 'inline-flex min-h-[44px] items-center text-dark-fg underline-offset-4 transition-colors hover:text-accent hover:underline'

  return (
    <footer className="on-dark mt-6 bg-dark text-dark-fg">
      <div className="container-site grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12">
        {/* Column 1: Institute Identity & Address (Full width on iPad Portrait, 5 cols on PC) */}
        <div className="md:col-span-2 lg:col-span-5">
          <div className="flex items-center gap-3.5">
            <Logo url={logo?.url} alt={t(locale, 'logoAlt')} size={56} />
            <div className="min-w-0">
              <p className="font-heading text-lg font-bold leading-snug">{t(locale, 'siteName')}</p>
              <p className="mt-0.5 text-sm text-dark-muted">{t(locale, 'siteNameEn')}</p>
            </div>
          </div>

          <address className="mt-5 max-w-md text-[0.95rem] not-italic leading-relaxed text-dark-muted sm:text-[1rem]">
            {c.address}
          </address>

          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-accent/40 bg-white/5 px-4 py-2 font-heading text-sm font-semibold text-accent no-underline transition hover:border-accent hover:bg-accent hover:text-ink"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{t(locale, 'viewMap')}</span>
            <span aria-hidden="true">↗</span>
            <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
          </a>
        </div>

        {/* Column 2: Contact Info & Office Hours */}
        <div className="lg:col-span-4">
          <h2 className="font-heading text-lg font-bold text-dark-fg">{t(locale, 'contactUs')}</h2>
          <dl className="mt-4 space-y-4 text-[0.95rem] sm:text-[1rem]">
            <div>
              <dt className="text-sm text-dark-muted">{t(locale, 'phone')}</dt>
              <dd className="mt-0.5">
                {telLinks(c.phone).map((n, i) => (
                  <React.Fragment key={n.text}>
                    {i > 0 && ', '}
                    {n.href ? (
                      <a href={n.href} className="inline-flex min-h-[36px] items-center text-dark-fg no-underline transition-colors hover:text-accent">
                        {n.text}
                      </a>
                    ) : (
                      n.text
                    )}
                  </React.Fragment>
                ))}
              </dd>
            </div>
            {c.fax && (
              <div>
                <dt className="text-sm text-dark-muted">{t(locale, 'fax')}</dt>
                <dd className="mt-0.5">{c.fax}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-dark-muted">{t(locale, 'email')}</dt>
              <dd className="mt-0.5">
                <a href={`mailto:${c.email}`} className="inline-flex min-h-[36px] items-center break-all text-dark-fg no-underline transition-colors hover:text-accent">
                  {c.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-dark-muted">{t(locale, 'officeHours')}</dt>
              <dd className="mt-0.5 space-y-0.5">
                {c.hoursLines.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        {/* Column 3: Quick Links & Related Links */}
        <div className="lg:col-span-3">
          <h2 className="font-heading text-lg font-bold text-dark-fg">{t(locale, 'quickLinks')}</h2>
          <ul className="mt-2">
            {quick.map((q) => (
              <li key={q.href}>
                <Link href={q.href} className={linkCls}>
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>

          {links.length > 0 && (
            <>
              <h2 className="mt-6 font-heading text-lg font-bold text-dark-fg">{t(locale, 'relatedLinks')}</h2>
              <ul className="mt-2">
                {links.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      <span>{l.label}</span>
                      <span aria-hidden="true" className="ml-1">↗</span>
                      <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/20">
        <div className="container-site flex flex-wrap items-center justify-between gap-3 py-4 text-sm text-dark-muted">
          <p>
            © {new Date().getFullYear() + (locale === 'th' ? 543 : 0)} {t(locale, 'siteName')} — {t(locale, 'copyright')}
          </p>
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center text-dark-muted underline-offset-4 transition-colors hover:text-dark-fg hover:underline"
          >
            {t(locale, 'staffLogin')}
          </Link>
        </div>
      </div>
    </footer>
  )
}