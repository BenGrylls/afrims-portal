import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { title: t(toLocale((await params).locale), 'calendar') }
}

const pad = (n: number) => String(n).padStart(2, '0')

export default async function CalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ m?: string }>
}) {
  const locale = toLocale((await params).locale)
  const { m } = await searchParams
  const nowBkk = new Date(Date.now() + 7 * 3600 * 1000)
  const currentKey = `${nowBkk.getUTCFullYear()}-${pad(nowBkk.getUTCMonth() + 1)}`
  const key = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : currentKey
  const [y, mo] = key.split('-').map(Number)
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${pad(mo + 1)}`
  const prev = mo === 1 ? `${y - 1}-12` : `${y}-${pad(mo - 1)}`

  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'calendar-events',
    where: { and: [{ eventDate: { greater_than_equal: `${key}-01T00:00:00+07:00` } }, { eventDate: { less_than: `${next}-01T00:00:00+07:00` } }] },
    sort: 'eventDate',
    locale,
    limit: 100,
    depth: 0,
  })

  const fmt = (opts: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale === 'th' ? 'th-TH-u-ca-buddhist' : 'en-GB', { timeZone: 'Asia/Bangkok', ...opts }).format(d)
  const monthLabel = fmt({ month: 'long', year: 'numeric' }, new Date(`${key}-15T12:00:00+07:00`))
  const href = (k: string) => `/${locale}/calendar${k === currentKey ? '' : `?m=${k}`}`

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'calendar')} crumbs={[{ label: t(locale, 'calendar') }]} />
      <PageBody narrow>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={href(prev)} className="btn btn-outline btn-sm" rel="prev">← {t(locale, 'prevMonth')}</Link>
          <h2 className="text-2xl font-bold" aria-live="polite">{monthLabel}</h2>
          <Link href={href(next)} className="btn btn-outline btn-sm" rel="next">{t(locale, 'nextMonth')} →</Link>
        </div>
        {key !== currentKey && <p className="mt-3 text-center"><Link href={href(currentKey)} className="font-semibold">{t(locale, 'today')}</Link></p>}

        {res.docs.length === 0 ? (
          <p className="mt-8 text-center text-muted">{t(locale, 'noUpcoming')}</p>
        ) : (
          <ul className="mt-8 space-y-3">
            {res.docs.map((ev: any) => {
              const d = new Date(ev.eventDate)
              const holiday = ev.eventType === 'public_holiday'
              return (
                <li key={ev.id} className="card flex gap-4 !p-4">
                  <time dateTime={ev.eventDate} className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-tint text-center">
                    <span className="font-heading text-2xl font-bold leading-none text-brand">{fmt({ day: 'numeric' }, d)}</span>
                    <span className="mt-1 text-sm text-muted">{fmt({ weekday: 'short' }, d)}</span>
                  </time>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{ev.title}</p>
                    {ev.description && <p className="mt-1 text-[0.95rem] text-muted">{ev.description}</p>}
                    {/^https?:\/\//i.test(ev.externalUrl || '') && (
                      <a href={ev.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[0.95rem] font-semibold">
                        {t(locale, 'readMore')} ↗<span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                      </a>
                    )}
                  </div>
                  <span className={`badge h-fit shrink-0 ${holiday ? '!bg-danger-soft !text-danger' : ''}`}>{holiday ? t(locale, 'holiday') : t(locale, 'instEvent')}</span>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}
