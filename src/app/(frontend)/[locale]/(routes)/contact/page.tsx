import React from 'react'
import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { contactOf } from '@/lib/site'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'contact') }
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale)
  const c = contactOf(await getSettings(locale), locale)
  const rows: [string, React.ReactNode][] = [
    [t(locale, 'address'), c.address],
    [t(locale, 'phone'), c.phone],
    [t(locale, 'email'), <a key="m" href={`mailto:${c.email}`}>{c.email}</a>],
    [t(locale, 'officeHours'), c.officeHours],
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
      </PageBody>
    </>
  )
}
