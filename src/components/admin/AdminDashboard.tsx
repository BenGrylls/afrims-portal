import React from 'react'
import { Gutter, Link } from '@payloadcms/ui'
import { PAGE_MAP, QUICK_TASKS, ROLE_LABELS, userCan } from '@/lib/adminMap'

const when = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})

const RECENT_SOURCES: {
  collection: string
  module: Parameters<typeof userCan>[1]
  type: (d: any) => string
}[] = [
  { collection: 'projects-and-reports', module: 'projects', type: (d) => (d.itemType === 'news' ? 'ข่าว' : d.itemType === 'annual_report' ? 'รายงานประจำปี' : 'โครงการเด่น') },
  { collection: 'procurements', module: 'procurement', type: () => 'ประกาศจัดซื้อ' },
  { collection: 'calendar-events', module: 'calendar', type: () => 'ปฏิทิน' },
  { collection: 'lab-articles', module: 'labs', type: () => 'บริการตรวจ' },
]

const pencil = 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4'

/** หน้าแรกของหลังบ้าน: เริ่มจาก "งานที่อยากทำ" และ "หน้าเว็บนี้แก้ที่ไหน" แทนรายการตารางทั้งหมด */
export const AdminDashboard = async (props: any) => {
  const { payload, user } = props

  const tasks = QUICK_TASKS.filter((t) => userCan(user, t.module))
  const map = PAGE_MAP.map((s) => ({ ...s, rows: s.rows.filter((r) => userCan(user, r.module)) })).filter((s) => s.rows.length > 0)

  // แก้ไขล่าสุด — ดึงเฉพาะเมนูที่มีสิทธิ์ ไม่ให้หน้าล่มถ้าตารางใดตารางหนึ่งมีปัญหา
  const recentLists = await Promise.all(
    RECENT_SOURCES.filter((s) => userCan(user, s.module)).map(async (s) => {
      try {
        const res = await payload.find({ collection: s.collection, sort: '-updatedAt', limit: 4, depth: 0, locale: 'th', overrideAccess: false, user })
        return res.docs.map((d: any) => ({
          key: `${s.collection}-${d.id}`,
          title: d.title || d.label || d.fullName || `#${d.id}`,
          type: s.type(d),
          updatedAt: d.updatedAt as string,
          href: `/admin/collections/${s.collection}/${d.id}`,
        }))
      } catch {
        return []
      }
    }),
  )
  const recent = recentLists.flat().sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 8)

  let pending = 0
  if (userCan(user, 'approval')) {
    try {
      const c = await payload.count({ collection: 'procurements', where: { status: { equals: 'pending_review' } }, overrideAccess: false, user })
      pending = c.totalDocs
    } catch {}
  }

  let audit: any[] = []
  if (userCan(user, 'audit')) {
    try {
      const res = await payload.find({ collection: 'audit-logs', sort: '-createdAt', limit: 6, depth: 0, overrideAccess: false, user })
      audit = res.docs
    } catch {}
  }

  const name = user?.fullName || user?.email || ''
  const role = ROLE_LABELS[user?.role as string]

  return (
    <Gutter className="afrims-dash">
      <header className="afrims-dash__head">
        <div>
          <p className="afrims-dash__hello">
            สวัสดี {name}
            {role ? <span className="afrims-dash__role">{role}</span> : null}
          </p>
          <h1>จะแก้ไขอะไรบนเว็บไซต์วันนี้</h1>
        </div>
        <a className="afrims-btn afrims-btn--ghost" href="/th" target="_blank" rel="noopener noreferrer">
          เปิดดูเว็บไซต์ <span className="sr-only">(เปิดในแท็บใหม่)</span>
        </a>
      </header>

      {pending > 0 && (
        <p className="afrims-callout" role="status">
          <strong>มีประกาศรออนุมัติเผยแพร่ {pending} รายการ</strong>
          <Link href="/admin/collections/procurements?where[status][equals]=pending_review">ตรวจและอนุมัติ</Link>
        </p>
      )}

      {tasks.length === 0 && map.length === 0 && (
        <p className="afrims-empty">บัญชีนี้ยังไม่ได้รับสิทธิ์แก้ไขเมนูใด กรุณาติดต่อผู้ดูแลระบบเพื่อขอสิทธิ์</p>
      )}

      <div className="afrims-dash__grid">
        <div className="afrims-dash__side">
          {tasks.length > 0 && (
            <section aria-labelledby="afr-tasks">
              <h2 id="afr-tasks">งานที่ทำบ่อย</h2>
              <ul className="afrims-tasks">
                {tasks.map((t) => {
                  const isCreate = t.href.split('?')[0].endsWith('/create')
                  return (
                    <li key={t.id}>
                      <Link href={t.href} className="afrims-task">
                        <span className="afrims-task__mark" aria-hidden="true">
                          {isCreate ? (
                            '+'
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={pencil} /></svg>
                          )}
                        </span>
                        <span className="afrims-task__text">
                          <span className="afrims-task__label">{t.label}</span>
                          <span className="afrims-task__hint">{t.hint}</span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {recent.length > 0 && (
            <section aria-labelledby="afr-recent">
              <h2 id="afr-recent">แก้ไขล่าสุด</h2>
              <ul className="afrims-recent">
                {recent.map((r) => (
                  <li key={r.key}>
                    <Link href={r.href} className="afrims-recent__link">
                      <span className="afrims-recent__title">{r.title}</span>
                      <span className="afrims-recent__meta">{r.type} · {when.format(new Date(r.updatedAt))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="afrims-dash__main">
          {map.length > 0 && (
            <section aria-labelledby="afr-map">
              <h2 id="afr-map">หน้าเว็บนี้ แก้ที่ไหน</h2>
              <p className="afrims-dash__lead">จัดตามเมนูของเว็บไซต์จริง เลือกหน้าที่ต้องการเปลี่ยน แล้วกดปุ่มด้านขวา</p>
              {map.map((s) => (
                <div className="afrims-map" key={s.section} role="group" aria-label={s.section}>
                  <h3>{s.section}</h3>
                  <ul>
                    {s.rows.map((r) => (
                      <li className="afrims-map__row" key={r.page}>
                        <div className="afrims-map__page">
                          <span className="afrims-map__name">{r.page}</span>
                          <a className="afrims-map__view" href={`/th${r.view}`} target="_blank" rel="noopener noreferrer">
                            ดูหน้านี้<span className="sr-only"> {r.page} (เปิดในแท็บใหม่)</span>
                          </a>
                        </div>
                        <p className="afrims-map__what">{r.what}</p>
                        <Link href={r.editHref} className="afrims-btn afrims-btn--sm">{r.editLabel}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {audit.length > 0 && (
            <section aria-labelledby="afr-audit">
              <h2 id="afr-audit">ความเคลื่อนไหวล่าสุดในระบบ</h2>
              <ul className="afrims-audit">
                {audit.map((a) => (
                  <li key={a.id}>
                    <span className="afrims-audit__who">{a.actorEmail}</span>
                    <span className="afrims-audit__what">{a.action} {a.module ? `· ${a.module}` : ''} {a.targetTitle ? `· ${a.targetTitle}` : ''}</span>
                    <time className="afrims-audit__when" dateTime={a.createdAt}>{when.format(new Date(a.createdAt))}</time>
                  </li>
                ))}
              </ul>
              <p><Link href="/admin/collections/audit-logs">ดูบันทึกทั้งหมด</Link></p>
            </section>
          )}
        </div>
      </div>
    </Gutter>
  )
}
