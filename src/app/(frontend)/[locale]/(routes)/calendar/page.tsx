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
const VALID_TYPES = ['news', 'institute_event', 'public_holiday'] as const
type FilterType = 'all' | (typeof VALID_TYPES)[number]

export default async function CalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ m?: string; type?: string; d?: string }>
}) {
  const locale = toLocale((await params).locale)
  const { m, type, d } = await searchParams

  const nowBkk = new Date(Date.now() + 7 * 3600 * 1000)
  const currentKey = `${nowBkk.getUTCFullYear()}-${pad(nowBkk.getUTCMonth() + 1)}`
  const key = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : currentKey
  const activeType: FilterType = type && (VALID_TYPES as readonly string[]).includes(type) ? (type as FilterType) : 'all'

  const [y, mo] = key.split('-').map(Number)
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${pad(mo + 1)}`
  const prev = mo === 1 ? `${y - 1}-12` : `${y}-${pad(mo - 1)}`

  const lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(y, mo, 0)).getUTCDate()
  const total = Math.ceil((lead + daysInMonth) / 7) * 7
  const cellKey = (i: number) => new Date(Date.UTC(y, mo - 1, 1 - lead + i)).toISOString().slice(0, 10)
  const cells = Array.from({ length: total }, (_, i) => cellKey(i))
  const monthFirst = `${key}-01`
  const monthLast = `${key}-${pad(daysInMonth)}`
  const selectedDay = d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= monthFirst && d <= monthLast ? d : ''

  const payload = await getPayloadClient()
  const rawAll = await loadRange(payload, locale, cells[0], cellKey(total))
  const all = activeType === 'all' ? rawAll : rawAll.filter((ev) => ev.type === activeType)

  const byDay = new Map<string, CalItem[]>()
  for (const ev of all) {
    const s0 = dayKey(ev.start)
    const e0 = ev.end && dayKey(ev.end) > s0 ? dayKey(ev.end) : s0
    let cur = new Date(`${s0 < cells[0] ? cells[0] : s0}T00:00:00Z`)
    for (let n = 0; n < 62; n++) {
      const k = cur.toISOString().slice(0, 10)
      if (k > e0 || k > cells[total - 1]) break
      byDay.set(k, [...(byDay.get(k) || []), ev])
      cur = new Date(cur.getTime() + 86400000)
    }
  }

  const monthItems = all.filter((ev) => dayKey(ev.start) <= monthLast && dayKey(ev.end || ev.start) >= monthFirst)
  const displayItems = selectedDay ? byDay.get(selectedDay) || [] : monthItems

  const todayKey = dayKey(new Date())
  const fmt = (opts: Intl.DateTimeFormatOptions, dt: Date) =>
    new Intl.DateTimeFormat(locale === 'th' ? 'th-TH-u-ca-buddhist' : 'en-GB', { timeZone: 'Asia/Bangkok', ...opts }).format(dt)
  const monthLabel = fmt({ month: 'long', year: 'numeric' }, new Date(`${key}-15T12:00:00+07:00`))
  const selectedDayLabel = selectedDay
    ? fmt({ day: 'numeric', month: 'long', year: 'numeric' }, new Date(`${selectedDay}T12:00:00+07:00`))
    : ''

  const buildHref = (opts: { m?: string; type?: FilterType; d?: string }) => {
    const s = new URLSearchParams()
    const targetM = opts.m ?? key
    const targetType = opts.type ?? activeType
    const targetD = opts.d !== undefined ? opts.d : selectedDay
    if (targetM !== currentKey) s.set('m', targetM)
    if (targetType !== 'all') s.set('type', targetType)
    if (targetD) s.set('d', targetD)
    const qs = s.toString()
    return qs ? `/${locale}/calendar?${qs}` : `/${locale}/calendar`
  }

  const filters: { id: FilterType; label: string; dotClass?: string }[] = [
    { id: 'all', label: locale === 'th' ? 'ทั้งหมด' : 'All' },
    { id: 'news', label: t(locale, 'newsEvent'), dotClass: 'bg-brand' },
    { id: 'institute_event', label: t(locale, 'instEvent'), dotClass: 'bg-accent' },
    { id: 'public_holiday', label: t(locale, 'holiday'), dotClass: 'bg-danger' },
  ]

  return (
    <>
      <PageHeader locale={locale} title={t(locale, 'calendar')} crumbs={[{ label: t(locale, 'calendar') }]} />
      <PageBody>
        {/* แถบกรองประเภทกิจกรรม + สัญลักษณ์สี (Legend) */}
        <nav aria-label={locale === 'th' ? 'กรองประเภทกิจกรรม' : 'Filter event types'} className="mb-4 -mx-4 sm:mx-0">
          <ul className="flex gap-2 overflow-x-auto px-4 pb-1 sm:flex-wrap sm:overflow-visible sm:px-0">
            {filters.map((f) => (
              <li key={f.id} className="shrink-0">
                <Link
                  href={buildHref({ type: f.id, d: selectedDay })}
                  aria-current={activeType === f.id ? 'page' : undefined}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink no-underline transition hover:border-brand hover:text-brand aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
                >
                  {f.dotClass && (
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-full ${activeType === f.id ? 'bg-white' : f.dotClass}`}
                    />
                  )}
                  <span>{f.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* หัวตารางปฏิทิน: ปุ่มเปลี่ยนเดือน + ชื่อเดือน + ปุ่ม "วันนี้" */}
        <div className="on-dark flex flex-wrap items-center justify-between gap-3 rounded-t-2xl bg-dark px-4 py-3 text-dark-fg">
          <div className="flex items-center gap-2">
            <Link
              href={buildHref({ m: prev, d: '' })}
              rel="prev"
              aria-label={t(locale, 'prevMonth')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 text-dark-fg no-underline transition hover:bg-white/15"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </Link>
            <Link
              href={buildHref({ m: next, d: '' })}
              rel="next"
              aria-label={t(locale, 'nextMonth')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/30 text-dark-fg no-underline transition hover:bg-white/15"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </Link>
            <h2 className="ml-1 font-heading text-lg font-bold text-accent sm:ml-2 sm:text-2xl" aria-live="polite">
              {monthLabel}
            </h2>
          </div>

          <Link
            href={buildHref({ m: currentKey, d: '' })}
            className={`inline-flex min-h-[40px] items-center justify-center rounded-xl px-4 text-sm font-semibold no-underline transition ${
              key === currentKey && !selectedDay
                ? 'border border-white/30 bg-white/10 text-dark-fg hover:bg-white/20'
                : 'bg-accent text-ink shadow-sm hover:brightness-105'
            }`}
          >
            {t(locale, 'today')}
          </Link>
        </div>

        {/* ปฏิทินย่อพร้อมจุดสีสำหรับ Smartphone (< 640px) — แตะเลือกวันได้ */}
        <div className="rounded-b-2xl border border-t-0 border-line bg-surface p-3 sm:hidden">
          <div className="grid grid-cols-7 gap-1 pb-2 text-center text-xs font-semibold">
            {cells.slice(0, 7).map((k, i) => (
              <div key={k} className={i === 0 || i === 6 ? 'text-accent-ink' : 'text-muted'}>
                {fmt({ weekday: 'short' }, new Date(`${k}T12:00:00+07:00`))}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((k) => {
              const inMonth = k >= monthFirst && k <= monthLast
              const evs = byDay.get(k) || []
              const isToday = k === todayKey
              const isSelected = k === selectedDay
              const hasHoliday = evs.some((e) => e.type === 'public_holiday')
              const hasNews = evs.some((e) => e.type === 'news')
              const hasInst = evs.some((e) => e.type === 'institute_event')

              const inner = (
                <>
                  <span className="text-sm font-semibold leading-none">{Number(k.slice(8))}</span>
                  <span className="mt-1 flex h-1.5 items-center justify-center gap-0.5">
                    {hasHoliday && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-danger'}`} />}
                    {hasNews && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-brand'}`} />}
                    {hasInst && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-accent'}`} />}
                  </span>
                </>
              )

              if (!inMonth) {
                return (
                  <div key={k} className="flex h-11 flex-col items-center justify-center rounded-xl text-muted opacity-35">
                    {inner}
                  </div>
                )
              }

              return (
                <Link
                  key={k}
                  href={buildHref({ d: isSelected ? '' : k })}
                  aria-current={isSelected ? 'date' : undefined}
                  className={`flex h-11 flex-col items-center justify-center rounded-xl no-underline transition ${
                    isSelected
                      ? 'bg-brand text-brand-fg shadow-sm'
                      : isToday
                        ? 'border-2 border-accent bg-accent-soft/40 text-ink'
                        : 'text-ink hover:bg-tint'
                  }`}
                >
                  {inner}
                </Link>
              )
            })}
          </div>
        </div>

        {/* ตารางปฏิทินเต็มรูปแบบสำหรับ iPad & PC (≥ 640px) — คลิกเลือกวันได้ */}
        <div className="hidden overflow-hidden rounded-b-2xl border border-t-0 border-line bg-surface sm:block">
          <table className="w-full table-fixed border-collapse" aria-label={monthLabel}>
            <thead>
              <tr>
                {cells.slice(0, 7).map((k, i) => (
                  <th
                    key={k}
                    scope="col"
                    className={`border-b border-line bg-tint px-1 py-2.5 text-center font-heading text-sm font-semibold ${
                      i === 0 || i === 6 ? 'text-accent-ink' : 'text-ink'
                    }`}
                  >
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
                    const isSelected = k === selectedDay
                    const hasHoliday = evs.some((e) => e.type === 'public_holiday')

                    return (
                      <td
                        key={k}
                        className={`h-28 border-b border-r border-line p-1.5 align-top last:border-r-0 ${
                          isSelected
                            ? 'bg-brand/10 outline outline-2 -outline-offset-2 outline-brand'
                            : inMonth
                              ? c === 0 || c === 6
                                ? 'bg-accent-soft/35'
                                : ''
                              : 'bg-page text-muted'
                        } ${isToday && !isSelected ? 'outline outline-2 -outline-offset-2 outline-accent' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          {inMonth ? (
                            <Link
                              href={buildHref({ d: isSelected ? '' : k })}
                              title={locale === 'th' ? 'คลิกเพื่อดูกิจกรรมเฉพาะวันนี้' : 'Filter events for this day'}
                              className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-semibold no-underline transition ${
                                isSelected
                                  ? 'bg-brand text-brand-fg'
                                  : isToday
                                    ? 'bg-accent text-ink'
                                    : 'text-ink hover:bg-tint'
                              }`}
                            >
                              {Number(k.slice(8))}
                            </Link>
                          ) : (
                            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-semibold text-muted opacity-50">
                              {Number(k.slice(8))}
                            </span>
                          )}
                          {hasHoliday && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-danger" />}
                        </div>
                        <ul className="mt-1 space-y-1">
                          {evs.slice(0, 2).map((e) => {
                            const cls = `block truncate rounded px-1.5 py-0.5 text-[0.8125rem] font-medium leading-tight no-underline ${
                              e.type === 'public_holiday'
                                ? 'bg-danger-soft text-danger'
                                : e.type === 'news'
                                  ? 'bg-brand text-brand-fg'
                                  : 'bg-accent-soft text-accent-ink'
                            }`
                            return (
                              <li key={e.key}>
                                {e.type === 'news' ? (
                                  <Link href={`/${locale}/news/${e.newsId}`} title={e.title} className={cls}>
                                    {e.title}
                                  </Link>
                                ) : (
                                  <span title={e.title} className={cls}>
                                    {e.title}
                                  </span>
                                )}
                              </li>
                            )
                          })}
                          {evs.length > 2 && (
                            <li>
                              <Link
                                href={buildHref({ d: k })}
                                className="px-1 text-[0.8125rem] font-semibold text-brand no-underline hover:underline"
                              >
                                +{evs.length - 2}
                              </Link>
                            </li>
                          )}
                        </ul>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* รายการกิจกรรมของเดือน หรือเฉพาะวันที่เลือก */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-xl font-bold text-ink">
              {selectedDay
                ? locale === 'th'
                  ? `กิจกรรมวันที่ ${selectedDayLabel}`
                  : `Events on ${selectedDayLabel}`
                : t(locale, 'eventsInMonth')}
            </h2>
            <span className="inline-flex items-center rounded-full bg-tint px-3 py-0.5 text-xs font-semibold text-muted">
              {displayItems.length} {locale === 'th' ? 'รายการ' : 'items'}
            </span>
          </div>

          {selectedDay && (
            <Link
              href={buildHref({ d: '' })}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-line bg-surface px-3.5 text-sm font-semibold text-brand no-underline transition hover:border-brand"
            >
              {locale === 'th' ? 'แสดงทั้งเดือน' : 'Show full month'}
            </Link>
          )}
        </div>

        {displayItems.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="font-medium text-muted">{t(locale, 'noUpcoming')}</p>
            {(selectedDay || activeType !== 'all') && (
              <Link
                href={buildHref({ type: 'all', d: '' })}
                className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-brand no-underline hover:border-brand"
              >
                {locale === 'th' ? 'แสดงกิจกรรมทั้งหมดในเดือนนี้' : 'Show all events this month'}
              </Link>
            )}
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {displayItems.map((ev) => {
              const shown = dayKey(ev.start) < monthFirst ? new Date(`${monthFirst}T12:00:00+07:00`) : new Date(ev.start)
              const holiday = ev.type === 'public_holiday'
              const isNews = ev.type === 'news'

              return (
                <li
                  key={ev.key}
                  className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-4 shadow-sm transition hover:border-brand/35 hover:shadow-md sm:gap-4 sm:p-5"
                >
                  <time
                    dateTime={dayKey(shown)}
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl text-center sm:h-16 sm:w-16 ${
                      holiday ? 'bg-danger-soft text-danger' : 'bg-tint text-brand'
                    }`}
                  >
                    <span className="font-heading text-xl font-bold leading-none sm:text-2xl">
                      {fmt({ day: 'numeric' }, shown)}
                    </span>
                    <span className="mt-1 text-xs font-medium opacity-80 sm:text-sm">
                      {fmt({ weekday: 'short' }, shown)}
                    </span>
                  </time>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`badge text-xs ${
                          holiday
                            ? '!bg-danger-soft !text-danger'
                            : isNews
                              ? '!bg-brand !text-brand-fg'
                              : '!bg-accent-soft !text-accent-ink'
                        }`}
                      >
                        {holiday ? t(locale, 'holiday') : isNews ? t(locale, 'newsEvent') : t(locale, 'instEvent')}
                      </span>
                      {ev.end && dayKey(ev.end) > dayKey(ev.start) && (
                        <span className="text-xs font-medium text-muted sm:text-sm">
                          {formatDateRange(ev.start, ev.end, locale)}
                        </span>
                      )}
                    </div>

                    {isNews ? (
                      <Link
                        href={`/${locale}/news/${ev.newsId}`}
                        className="mt-1.5 block font-heading text-base font-bold leading-snug text-ink no-underline hover:text-brand sm:text-lg"
                      >
                        {ev.title}
                      </Link>
                    ) : (
                      <h3 className="mt-1.5 font-heading text-base font-bold leading-snug text-ink sm:text-lg">
                        {ev.title}
                      </h3>
                    )}

                    {ev.description && (
                      <p className="mt-1 text-sm leading-relaxed text-muted sm:text-[0.95rem]">{ev.description}</p>
                    )}

                    {(isNews || /^https?:\/\//i.test(ev.externalUrl || '')) && (
                      <div className="mt-2.5 flex flex-wrap gap-3">
                        {isNews && (
                          <Link
                            href={`/${locale}/news/${ev.newsId}`}
                            className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-brand no-underline hover:underline"
                          >
                            <span>{t(locale, 'readNews')}</span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        )}
                        {/^https?:\/\//i.test(ev.externalUrl || '') && (
                          <a
                            href={ev.externalUrl!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-brand no-underline hover:underline"
                          >
                            <span>{t(locale, 'readMore')}</span>
                            <span aria-hidden="true">↗</span>
                            <span className="sr-only"> {t(locale, 'opensNewTab')}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </PageBody>
    </>
  )
}