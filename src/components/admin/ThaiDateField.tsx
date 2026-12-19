'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FieldLabel, useField, useLocale } from '@payloadcms/ui'
import type { DateFieldClientComponent } from 'payload'

const MONTHS_TH = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
]
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const DAYS_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
const DAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function parseDate(val?: string | null): Date | null {
  if (!val) return null
  const d = new Date(val)
  return isNaN(d.getTime()) ? null : d
}

export const ThaiDateField: DateFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path })
  const locale = useLocale()
  const isTh = (locale?.code || 'th') === 'th'

  const selected = useMemo(() => parseDate(value), [value])
  const [open, setOpen] = useState(false)
  const [viewYear, setViewYear] = useState<number>(() => (selected || new Date()).getFullYear())
  const [viewMonth, setViewMonth] = useState<number>(() => (selected || new Date()).getMonth())
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (selected) {
      setViewYear(selected.getFullYear())
      setViewMonth(selected.getMonth())
    }
  }, [selected])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const displayText = useMemo(() => {
    if (!selected) return ''
    const dd = String(selected.getDate()).padStart(2, '0')
    const mm = String(selected.getMonth() + 1).padStart(2, '0')
    const yyyy = selected.getFullYear() + (isTh ? 543 : 0)
    return `${dd}/${mm}/${yyyy}`
  }, [selected, isTh])

  const years = useMemo(() => {
    const nowY = new Date().getFullYear()
    const list: number[] = []
    for (let y = nowY + 5; y >= nowY - 15; y--) list.push(y)
    if (!list.includes(viewYear)) list.push(viewYear)
    return list.sort((a, b) => b - a)
  }, [viewYear])

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const prevDays = new Date(viewYear, viewMonth, 0).getDate()
    const grid: { date: Date; outside: boolean }[] = []

    for (let i = firstDay - 1; i >= 0; i--) {
      grid.push({ date: new Date(viewYear, viewMonth - 1, prevDays - i), outside: true })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      grid.push({ date: new Date(viewYear, viewMonth, d), outside: false })
    }
    while (grid.length < 42) {
      const nextD = grid.length - (firstDay + daysInMonth) + 1
      grid.push({ date: new Date(viewYear, viewMonth + 1, nextD), outside: true })
    }
    return grid
  }, [viewYear, viewMonth])

  const pickDate = (d: Date) => {
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    setValue(`${yyyy}-${mm}-${dd}T12:00:00.000Z`)
    setOpen(false)
  }

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const isSameDay = (a: Date | null, b: Date) =>
    !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

  const months = isTh ? MONTHS_TH : MONTHS_EN
  const days = isTh ? DAYS_TH : DAYS_EN

  return (
    <div
      ref={wrapRef}
      className="field-type date"
      style={{ flex: '1 1 0', minWidth: 0, position: 'relative', '--field-width': field.admin?.width || '50%' } as React.CSSProperties}
    >
      <FieldLabel
        htmlFor={`field-${path}`}
        label={field.label || 'วันที่'}
        required={field.required}
      />

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          id={`field-${path}`}
          type="text"
          readOnly
          value={displayText}
          placeholder={isTh ? 'วว/ดด/ปปปป (พ.ศ.)' : 'dd/mm/yyyy'}
          onClick={() => setOpen((o) => !o)}
          style={{
            width: '100%',
            height: '40px',
            padding: '0 64px 0 12px',
            borderRadius: '4px',
            border: '1px solid var(--theme-elevation-150)',
            backgroundColor: 'var(--theme-input-bg)',
            color: 'var(--theme-elevation-800)',
            fontSize: '14px',
            cursor: 'pointer',
          }}
        />
        {value && !field.required && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={(e) => {
              e.stopPropagation()
              setValue('')
            }}
            style={{
              position: 'absolute',
              right: '36px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--theme-elevation-500)',
              fontSize: '16px',
              padding: '4px',
            }}
          >
            ×
          </button>
        )}
        <button
          type="button"
          aria-label="Toggle calendar"
          onClick={() => setOpen((o) => !o)}
          style={{
            position: 'absolute',
            right: '8px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--theme-elevation-600)',
            display: 'flex',
            alignItems: 'center',
            padding: '4px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </button>
      </div>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            zIndex: 50,
            width: '296px',
            background: 'var(--theme-elevation-0, #fff)',
            border: '1px solid var(--theme-elevation-150, #ddd)',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
            padding: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '8px' }}>
            <button
              type="button"
              onClick={prevMonth}
              style={{
                border: '1px solid var(--theme-elevation-150)',
                background: 'var(--theme-elevation-50)',
                borderRadius: '4px',
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              ‹
            </button>
            <select
              value={viewMonth}
              onChange={(e) => setViewMonth(Number(e.target.value))}
              style={{
                flex: 1,
                height: '28px',
                border: '1px solid var(--theme-elevation-150)',
                borderRadius: '4px',
                padding: '0 4px',
                fontSize: '13px',
                background: 'var(--theme-input-bg)',
              }}
            >
              {months.map((m, idx) => (
                <option key={m} value={idx}>{m}</option>
              ))}
            </select>
            <select
              value={viewYear}
              onChange={(e) => setViewYear(Number(e.target.value))}
              style={{
                width: '76px',
                height: '28px',
                border: '1px solid var(--theme-elevation-150)',
                borderRadius: '4px',
                padding: '0 4px',
                fontSize: '13px',
                background: 'var(--theme-input-bg)',
              }}
            >
              {years.map((y) => (
                <option key={y} value={y}>{isTh ? y + 543 : y}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={nextMonth}
              style={{
                border: '1px solid var(--theme-elevation-150)',
                background: 'var(--theme-elevation-50)',
                borderRadius: '4px',
                width: '28px',
                height: '28px',
                cursor: 'pointer',
              }}
            >
              ›
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', textAlign: 'center', marginBottom: '4px' }}>
            {days.map((d) => (
              <div key={d} style={{ fontSize: '12px', fontWeight: 600, color: 'var(--theme-elevation-500)', padding: '4px 0' }}>
                {d}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {cells.map((cell, idx) => {
              const active = isSameDay(selected, cell.date)
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => pickDate(cell.date)}
                  style={{
                    height: '32px',
                    borderRadius: '4px',
                    border: active ? '1px solid #166534' : '1px solid transparent',
                    background: active ? '#166534' : 'transparent',
                    color: active ? '#fff' : cell.outside ? 'var(--theme-elevation-350)' : 'var(--theme-elevation-800)',
                    fontWeight: active ? 700 : 400,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  {cell.date.getDate()}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}