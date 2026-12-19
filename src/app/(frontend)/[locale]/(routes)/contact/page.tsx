import React from 'react'
import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { contactOf, telLinks } from '@/lib/site'
import { MapEmbed } from '@/components/MapEmbed'
import { CopyButton } from '@/components/CopyButton'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'contact') }
}

type IconName = 'pin' | 'phone' | 'fax' | 'mail' | 'clock' | 'external'

function ContactIcon({ name }: { name: IconName }) {
  const props = {
    className: 'h-5 w-5',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  switch (name) {
    case 'pin':
      return (
        <svg {...props}>
          <path d="M12 21s7-5.686 7-11a7 7 0 1 0-14 0c0 5.314 7 11 7 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      )
    case 'phone':
      return (
        <svg {...props}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
        </svg>
      )
    case 'fax':
      return (
        <svg {...props}>
          <path d="M6 9V3h12v6" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="7" rx="1" />
        </svg>
      )
    case 'mail':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case 'external':
      return (
        <svg {...props} className="h-4 w-4">
          <path d="M15 3h6v6" />
          <path d="M10 14 21 3" />
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </svg>
      )
  }
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const c = contactOf(await getSettings(locale), locale)

  const subtitle =
    locale === 'th'
      ? 'สอบถามข้อมูลการตรวจทางห้องปฏิบัติการ ติดต่อราชการ หรือดูแผนที่การเดินทางมายังสถาบัน'
      : 'Contact us for laboratory testing inquiries, official correspondence, or directions to AFRIMS.'

  const openMapLabel = locale === 'th' ? 'เปิดใน Google Maps' : 'Open in Google Maps'

  const phoneNode = (value: string) => (
    <span className="flex flex-wrap gap-x-2 gap-y-1">
      {telLinks(value).map((n, i) => (
        <React.Fragment key={n.text}>
          {i > 0 && <span className="text-slate-400">•</span>}
          {n.href ? (
            <a href={n.href} className="font-medium text-brand hover:underline">
              {n.text}
            </a>
          ) : (
            <span>{n.text}</span>
          )}
        </React.Fragment>
      ))}
    </span>
  )

  const rows: { icon: IconName; label: string; value: React.ReactNode }[] = [
    {
      icon: 'pin',
      label: t(locale, 'address'),
      value: (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span>{c.address}</span>
          <CopyButton text={c.address} locale={locale} label={t(locale, 'address')} />
        </div>
      ),
    },
    { icon: 'phone', label: t(locale, 'phone'), value: phoneNode(c.phone) },
    { icon: 'fax', label: t(locale, 'fax'), value: c.fax },
    {
      icon: 'mail',
      label: t(locale, 'email'),
      value: (
        <div key="m" className="flex flex-wrap items-center justify-between gap-2">
          <a href={`mailto:${c.email}`} className="break-all font-medium text-brand hover:underline">
            {c.email}
          </a>
          <CopyButton text={c.email} locale={locale} label={t(locale, 'email')} />
        </div>
      ),
    },
    {
      icon: 'clock',
      label: t(locale, 'officeHours'),
      value: (
        <ul key="h" className="space-y-0.5">
          {c.hoursLines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      ),
    },
  ]

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'contactTitle')} crumbs={[{ label: t(locale, 'contact') }]} />
      <PageBody>
        <p className="mb-8 max-w-2xl text-base leading-relaxed text-slate-600">{subtitle}</p>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="card p-6 sm:p-7">
              <dl className="divide-y divide-line">
                {rows.map(({ icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/80 bg-amber-50 text-amber-800">
                      <ContactIcon name={icon} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="font-heading text-sm font-bold text-brand">{label}</dt>
                      <dd className="mt-1 text-slate-800 leading-relaxed">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>

              {c.mapLink && (
                <div className="mt-6 border-t border-line pt-5">
                  <a
                    href={c.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                  >
                    <span>{openMapLabel}</span>
                    <ContactIcon name="external" />
                  </a>
                </div>
              )}
            </div>
          </div>

          <section aria-labelledby="map-title" className="lg:col-span-7">
            <h2 id="map-title" className="section-title">{t(locale, 'map')}</h2>
            <div className="mt-4">
              <MapEmbed src={c.mapEmbedSrc} link={c.mapLink} locale={locale} />
            </div>
          </section>
        </div>
      </PageBody>
    </>
  )
}