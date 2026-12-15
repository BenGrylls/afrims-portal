'use client'
import React, { useState } from 'react'

type Row = { day: string; title: string; titleEn?: string; status: 'new' | 'duplicate' }

const TEMPLATE = '\uFEFFdate,name_th,name_en\n2027-01-01,ตัวอย่างชื่อวันหยุด,Example holiday name\n'

const thDate = (d: string) => new Intl.DateTimeFormat('th-TH-u-ca-buddhist', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))

export function HolidayImportForm() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState('')
  const [filename, setFilename] = useState('')
  const [preview, setPreview] = useState<Row[] | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const call = async (confirm: boolean) => {
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch('/api/calendar-events/import-holidays', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename, confirm }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ ok: false, text: data?.error || 'นำเข้าไม่สำเร็จ' })
        return
      }
      setErrors(data.errors || [])
      if (confirm) {
        setMessage({ ok: true, text: `นำเข้าสำเร็จ ${data.created} วัน${data.skipped ? ` (ข้ามที่มีอยู่แล้ว ${data.skipped} วัน)` : ''} — รีเฟรชหน้าเพื่อดูรายการ` })
        setPreview(null)
        setText('')
      } else {
        setPreview(data.preview)
      }
    } catch {
      setMessage({ ok: false, text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' })
    } finally {
      setBusy(false)
    }
  }

  const onFile = async (f: File | undefined) => {
    setPreview(null)
    setMessage(null)
    setErrors([])
    if (!f) return
    if (f.size > 1_000_000) return setMessage({ ok: false, text: 'ไฟล์ใหญ่เกิน 1 MB' })
    setFilename(f.name)
    setText(await f.text())
  }

  const newCount = preview?.filter((r) => r.status === 'new').length ?? 0
  const btn = (primary: boolean): React.CSSProperties => ({
    padding: '8px 16px', borderRadius: 6, cursor: busy ? 'wait' : 'pointer', fontWeight: 600,
    border: '1px solid var(--theme-elevation-800)', background: primary ? 'var(--theme-elevation-800)' : 'transparent', color: primary ? 'var(--theme-elevation-0)' : 'var(--theme-elevation-800)',
  })

  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} style={btn(!open)}>
        {open ? 'ปิดการนำเข้า' : 'นำเข้าไฟล์วันหยุด (CSV / ICS)'}
      </button>
      {open && (
        <div style={{ marginTop: 12, border: '1px solid var(--theme-elevation-150)', borderRadius: 8, padding: 16 }}>
          <p style={{ marginTop: 0 }}>
            เลือกไฟล์ <strong>.csv</strong> (บันทึกเป็น <strong>CSV UTF-8</strong> จาก Excel) หรือ <strong>.ics</strong> — CSV ใช้คอลัมน์: วันที่, ชื่อภาษาไทย, ชื่อภาษาอังกฤษ (ไม่บังคับ)
            วันที่เขียนได้เป็น 2027-01-31, 31/01/2027 หรือปี พ.ศ. (เช่น 31/01/2570) — วันที่ที่มีวันหยุดอยู่แล้วจะข้าม ไม่ทับของเดิม
          </p>
          <p>
            <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`} download="holidays-template.csv">ดาวน์โหลดไฟล์ตัวอย่าง (CSV)</a>
          </p>
          <input type="file" accept=".csv,.ics,.txt,text/csv,text/calendar" onChange={(e) => onFile(e.target.files?.[0])} aria-label="เลือกไฟล์วันหยุด" />
          {text && !preview && (
            <p>
              <button type="button" disabled={busy} onClick={() => call(false)} style={btn(true)}>{busy ? 'กำลังตรวจ…' : 'ตรวจไฟล์ก่อนนำเข้า'}</button>
            </p>
          )}

          {errors.length > 0 && (
            <ul style={{ color: 'var(--theme-error-500)' }}>
              {errors.slice(0, 20).map((e) => <li key={e}>{e}</li>)}
              {errors.length > 20 && <li>…และอีก {errors.length - 20} รายการ</li>}
            </ul>
          )}

          {preview && (
            <div>
              <p><strong>พบ {preview.length} วัน</strong> — ใหม่ {newCount} วัน, มีอยู่แล้ว/ซ้ำ {preview.length - newCount} วัน (จะข้าม)</p>
              <div style={{ maxHeight: 320, overflow: 'auto', border: '1px solid var(--theme-elevation-150)', borderRadius: 6 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr><th style={{ textAlign: 'left', padding: 8 }}>วันที่</th><th style={{ textAlign: 'left', padding: 8 }}>ชื่อ</th><th style={{ textAlign: 'left', padding: 8 }}>สถานะ</th></tr>
                  </thead>
                  <tbody>
                    {preview.map((r, i) => (
                      <tr key={`${r.day}-${i}`} style={{ opacity: r.status === 'duplicate' ? 0.55 : 1 }}>
                        <td style={{ padding: 8 }}>{thDate(r.day)}</td>
                        <td style={{ padding: 8 }}>{r.title}{r.titleEn ? ` / ${r.titleEn}` : ''}</td>
                        <td style={{ padding: 8 }}>{r.status === 'new' ? 'ใหม่' : 'ข้าม (มีอยู่แล้ว)'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ display: 'flex', gap: 8, marginBottom: 0 }}>
                <button type="button" disabled={busy || newCount === 0} onClick={() => call(true)} style={btn(true)}>{busy ? 'กำลังนำเข้า…' : `ยืนยันนำเข้า ${newCount} วัน`}</button>
                <button type="button" disabled={busy} onClick={() => { setPreview(null); setText(''); setErrors([]) }} style={btn(false)}>ยกเลิก</button>
              </p>
            </div>
          )}
          {message && <p role="status" style={{ color: message.ok ? 'var(--theme-success-500)' : 'var(--theme-error-500)', fontWeight: 600 }}>{message.text}</p>}
        </div>
      )}
    </div>
  )
}
