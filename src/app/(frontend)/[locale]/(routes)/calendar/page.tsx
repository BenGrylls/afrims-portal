import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/data'
import { dayKey, formatDateRange, t, toLocale } from '@/lib/i18n'
import { loadRange, type CalItem } from '@/lib/events'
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

  // ตารางเดือน: เริ่มที่วันอาทิตย์ แถวละ 7 วัน (คำนวณด้วยปฏิทินล้วน ไม่ผูกเขตเวลา)
  const lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(y, mo, 0)).getUTCDate()
  const total = Math.ceil((lead + daysInMonth) / 7) * 7
  const cellKey = (i: number) => new Date(Date.UTC(y, mo - 1, 1 - lead + i)).toISOString().slice(0, 10)
  const cells = Array.from({ length: total }, (_, i) => cellKey(i))
  const monthFirst = `${key}-01`
  const monthLast = `${key}-${pad(daysInMonth)}`

  const payload = await getPayloadClient()
  const all = await loadRange(payload, locale, cells[0], cellKey(total))
  const byDay = new Map<string, CalItem[]>()
  for (const ev of all) {
    const s0 = dayKey(ev.start)
    const e0 = ev.end && dayKey(ev.end) > s0 ? dayKey(ev.end) : s0
    let d = new Date(`${(s0 < cells[0] ? cells[0] : s0)}T00:00:00Z`)
    for (let n = 0; n < 62; n++) {
      const k = d.toISOString().slice(0, 10)
      if (k > e0 || k > cells[total - 1]) break
      byDay.set(k, [...(byDay.get(k) || []), ev])
      d = new Date(d.getTime() + 86400000)
    }
  }
  // รายการของเดือนนี้ (ชื่อเต็ม ใช้บนมือถือและเป็นข้อความสำรองของตาราง)
  const items = all.filter((ev) => dayKey(ev.start) <= monthLast && dayKey(ev.end || ev.start) >= monthFirst)
  const todayKey = dayKey(new Date())

  const fmt = (opts: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat(locale === 'th' ? 'th-TH-u-ca-buddhist' : 'en-GB', { timeZone: 'Asia/Bangkok', ...opts }).format(d)
  const monthLabel = fmt({ month: 'long', year: 'numeric' }, new Date(`${key}-15T12:00:00+07:00`))
  const href = (k: string) => `/${locale}/calendar${k === currentKey ? '' : `?m=${k}`}`

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'calendar')} crumbs={[{ label: t(locale, 'calendar') }]} />
      <PageBody>
        {/* หัวตาราง: เดือน + ปุ่มเลื่อนเดือน + กลับเดือนปัจจุบัน */}
        <div className="on-dark flex flex-wrap items-center justify-between gap-3 rounded-t-xl bg-dark px-4 py-3 text-dark-fg">
          <div className="flex items-center gap-2">
            <Link href={href(prev)} rel="prev" aria-label={t(locale, 'prevMonth')} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/30 text-dark-fg no-underline hover:bg-white/10">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
            </Link>
            <Link href={href(next)} rel="next" aria-label={t(locale, 'nextMonth')} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/30 text-dark-fg no-underline hover:bg-white/10">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
            </Link>
            <h2 className="ml-2 font-heading text-xl font-bold text-accent sm:text-2xl" aria-live="polite">{monthLabel}</h2>
          </div>
          {key !== currentKey && <Link href={href(currentKey)} className="btn btn-accent btn-sm">{t(locale, 'today')}</Link>}
        </div>

        {/* ตารางปฏิทิน (จอ ≥ 640px) — บนมือถือใช้รายการด้านล่างแทน */}
        <div className="hidden overflow-hidden rounded-b-xl border border-t-0 border-line bg-surface sm:block">
          <table className="w-full table-fixed border-collapse" aria-label={monthLabel}>
            <thead>
              <tr>
                {cells.slice(0, 7).map((k, i) => (
                  <th key={k} scope="col" className={`border-b border-line bg-tint px-1 py-2 text-center font-heading text-sm font-medium ${i === 0 || i === 6 ? 'text-accent-ink' : 'text-ink'}`}>
                    {fmt({ weekday: 'short' }, new Date(`${k}T12:00:00+07:00`))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: total / 7 }, (_, r) => (
                <tr key={r}>
                  {cells.slice(r * 7, r * 7 + 7).map((k, c) => {
                    const inMonth = k >= monthFirst && k <= monthLast
                    const evs = byDay.get(k) || []
                    const isToday = k === todayKey
                    const hasHoliday = evs.some((e) => e.type === 'public_holiday')
                    return (
                      <td key={k} className={`h-28 border-b border-r border-line align-top p-1.5 last:border-r-0 ${inMonth ? (c === 0 || c === 6 ? 'bg-accent-soft/40' : '') : 'bg-page text-muted'} ${isToday ? 'outline outline-2 -outline-offset-2 outline-accent' : ''}`}>
                        <div className="flex items-center justify-between">
                          <span className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-semibold ${isToday ? 'bg-brand text-brand-fg' : inMonth ? 'text-ink' : 'text-muted opacity-60'}`}>{Number(k.slice(8))}</span>
                          {hasHoliday && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-danger" />}
                        </div>
                        <ul className="mt-1 space-y-1">
                          {evs.slice(0, 2).map((e) => {
                            const cls = `block truncate rounded px-1.5 py-0.5 text-[0.8125rem] font-medium leading-tight no-underline ${
                              e.type === 'public_holiday' ? 'bg-danger-soft text-danger' : e.type === 'news' ? 'bg-brand text-brand-fg' : 'bg-accent-soft text-accent-ink'
                            }`
                            return (
                              <li key={e.key}>
                                {e.type === 'news' ? <Link href={`/${locale}/news/${e.newsId}`} title={e.title} className={cls}>{e.title}</Link> : <span title={e.title} className={cls}>{e.title}</span>}
                              </li>
                            )
                          })}
                          {evs.length > 2 && <li className="px-1 text-[0.8125rem] font-semibold text-muted">+{evs.length - 2}</li>}
                        </ul>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* รายการกิจกรรมของเดือน (ชื่อเต็ม ช่วงวัน และลิงก์ไปอ่านข่าว) */}
        <h2 className="mt-10 text-xl font-bold">{t(locale, 'eventsInMonth')}</h2>
        {items.length === 0 ? (
          <p className="mt-4 text-muted">{t(locale, 'noUpcoming')}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {items.map((ev) => {
              // กิจกรรมหลายวันที่เริ่มก่อนเดือนนี้ ให้แสดงวันที่ 1 ของเดือน
              const shown = dayKey(ev.start) < `${key}-01` ? new Date(`${key}-01T12:00:00+07:00`) : new Date(ev.start)
              const holiday = ev.type === 'public_holiday'
              const isNews = ev.type === 'news'
              return (
                <li key={ev.key} className="card flex gap-4 !p-4">
                  <time dateTime={dayKey(shown)} className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-tint text-center">
                    <span className="font-heading text-2xl font-bold leading-none text-brand">{fmt({ day: 'numeric' }, shown)}</span>
                    <span className="mt-1 text-sm text-muted">{fmt({ weekday: 'short' }, shown)}</span>
                  </time>
                  <div className="min-w-0 flex-1">
                    {isNews ? (
                      <Link href={`/${locale}/news/${ev.newsId}`} className="block font-semibold text-ink underline-offset-4 hover:underline">{ev.title}</Link>
                    ) : (
                      <p className="font-semibold">{ev.title}</p>
                    )}
                    {ev.end && dayKey(ev.end) > dayKey(ev.start) && <p className="mt-1 text-[0.95rem] text-muted">{formatDateRange(ev.start, ev.end, locale)}</p>}
                    {ev.description && <p className="mt-1 text-[0.95rem] text-muted">{ev.description}</p>}
                    {isNews && (
                      <Link href={`/${locale}/news/${ev.newsId}`} className="mt-1 inline-block text-[0.95rem] font-semibold">{t(locale, 'readNews')} →</Link>
                    )}
                    {/^https?:\/\//i.test(ev.externalUrl || '') && (
                      <a href={ev.externalUrl!} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[0.95rem] font-semibold">
                        {t(locale, 'readMore')} ↗<span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                      </a>
                    )}
                  </div>
                  <span className={`badge h-fit shrink-0 ${holiday ? '!bg-danger-soft !text-danger' : ''}`}>{holiday ? t(locale, 'holiday') : isNews ? t(locale, 'newsEvent') : t(locale, 'instEvent')}</span>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}
