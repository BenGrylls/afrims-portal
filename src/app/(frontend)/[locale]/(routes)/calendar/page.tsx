import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

export default async function CalendarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const payload = await getPayload({ config })
  const events = await payload.find({
    collection: 'calendar-events',
    sort: 'eventDate',
    locale: locale === 'en' ? 'en' : 'th',
    limit: 100,
  })

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-afrims">ปฏิทินกิจกรรมและวันหยุดราชการ</h1>
      <div className="mt-6 space-y-3">
        {events.docs.map((ev: any) => (
          <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm">
            <div>
              <div className="text-xs font-semibold text-gray-500">
                {new Date(ev.eventDate).toLocaleDateString('th-TH', { dateStyle: 'long' })}
              </div>
              <div className="font-bold">{ev.title}</div>
              {ev.description && <p className="mt-1 text-xs text-gray-600">{ev.description}</p>}
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                ev.eventType === 'public_holiday' ? 'bg-red-50 text-red-700' : 'bg-afrims-surface text-afrims'
              }`}
            >
              {ev.eventType === 'public_holiday' ? 'วันหยุดราชการไทย' : 'กิจกรรมสถาบัน (CMS)'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
