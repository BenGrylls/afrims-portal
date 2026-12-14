import React from 'react'
import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { contactOf, telLinks } from '@/lib/site'
import { MapEmbed } from '@/components/MapEmbed'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'contact') }
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const c = contactOf(await getSettings(locale), locale)
  const phoneNode = (value: string) => (
    <span>
      {telLinks(value).map((n, i) => (
        <React.Fragment key={n.text}>
          {i > 0 && ', '}
          {n.href ? <a href={n.href}>{n.text}</a> : n.text}
        </React.Fragment>
      ))}
    </span>
  )
  const rows: [string, React.ReactNode][] = [
    [t(locale, 'address'), c.address],
    [t(locale, 'phone'), phoneNode(c.phone)],
    [t(locale, 'fax'), c.fax],
    [t(locale, 'email'), <a key="m" href={`mailto:${c.email}`}>{c.email}</a>],
    [
      t(locale, 'officeHours'),
      <ul key="h" className="space-y-0.5">
        {c.hoursLines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>,
    ],
  ]
  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'contactTitle')} crumbs={[{ label: t(locale, 'contact') }]} />
      <PageBody narrow>
        <dl className="card divide-y divide-line">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-4 sm:gap-4">
              <dt className="font-heading font-bold text-brand">{k}</dt>
              <dd className="sm:col-span-3">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="map-title" className="mt-10">
          <h2 id="map-title" className="section-title">{t(locale, 'map')}</h2>
          <div className="mt-5">
            <MapEmbed src={c.mapEmbedSrc} link={c.mapLink} locale={locale} />
          </div>
        </section>
      </PageBody>
    </>
  )
}
