'use client'
import React from 'react'
import { PdfDocumentViewer } from './PdfDocumentViewer'

const TH_MONTHS = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม']
const EN_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

export function AfrimsPortalSections(props: any) {
  const {
    lang, dbDocs, pills, procCat, setProcCat, procYear, setProcYear,
    procSearch, setProcSearch, distinctYears, filteredDocs,
    cmsCalendar, calYear, setCalYear, calMonth, setCalMonth,
    selectedDate, setSelectedDate, siteSettings,
    modalData, setModalData, cookieDismissed, setCookieDismissed,
    splashDismissed, setSplashDismissed, jumpTo, setLabTab,
  } = props

  const newsItems = dbDocs.filter((d: any) => d.catCode === 'newsletter').slice(0, 3)

  const firstDow = new Date(calYear, calMonth, 1).getDay()
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate()
  const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`

  const mappedEvents = cmsCalendar.map((ev: any) => ({
    id: ev.id,
    date: String(ev.eventDate).slice(0, 10),
    title: ev.title,
    description: ev.description,
    type: ev.eventType === 'public_holiday' ? 'holiday' : 'event',
  }))

  const visibleEvents = mappedEvents
    .filter((ev: any) => (selectedDate ? ev.date === selectedDate : ev.date.startsWith(monthPrefix)))
    .sort((a: any, b: any) => a.date.localeCompare(b.date))

  const splash = siteSettings?.splashModal
  const splashImg = typeof splash?.bannerImage === 'object' ? splash.bannerImage : null

  return (
    <>
      {/* 1. News (3-Column Card Grid) & Procurement Documents (Tabs) */}
      <section id="news" className="bg-[#EBF3FA]/60 py-16 lg:py-20">
        <div className="container-afrims">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="bs-badge bs-badge-blue">NEWS & PUBLIC RELATIONS</span>
              <h2 className="mt-3 text-2xl font-bold text-[#0B2545] sm:text-3xl">ข่าวประชาสัมพันธ์และจดหมายข่าว</h2>
              <div className="bs-gold-bar" />
            </div>
            <a href="/admin/collections/procurements" className="bs-btn bs-btn-sm bs-btn-outline">+ เพิ่มข่าวประชาสัมพันธ์ ↗</a>
          </div>

          {newsItems.length === 0 ? (
            <div className="mb-16 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[#475569]">
              ยังไม่มีข่าวประชาสัมพันธ์ — เพิ่มข้อมูลโดยเลือกหมวด &quot;7. สื่อประชาสัมพันธ์ / จดหมายข่าว&quot; ในเมนู Procurements ของหน้า /admin
            </div>
          ) : (
            <div className="mb-16 grid gap-6 md:grid-cols-3">
              {newsItems.map((n: any) => (
                <article key={n.id} className="bs-card bs-card-hover flex flex-col overflow-hidden p-0">
                  <div className="flex h-40 items-center justify-center bg-gradient-to-br from-[#0B2545] to-[#1D63B8] p-6 text-center text-white">
                    <div>
                      <span className="rounded-full bg-[#C59B27] px-3 py-0.5 text-[11px] font-bold text-white">AFRIMS NEWS</span>
                      <div className="mt-2 line-clamp-2 font-heading text-sm font-semibold text-slate-100">{n.title}</div>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="text-xs font-medium text-[#475569]">วันที่เผยแพร่: {n.date}</div>
                      <h3 className="mt-2 line-clamp-2 text-base font-bold text-[#0B2545]">{n.title}</h3>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="bs-btn bs-btn-sm bs-btn-primary"
                        onClick={() =>
                          setModalData({
                            title: n.title,
                            body: n.pdfObj ? (
                              <PdfDocumentViewer title={n.title} pdfDownloadUrl={n.pdfObj.url} pageImageUrls={n.pdfPages} />
                            ) : (
                              <p className="text-sm text-[#475569]">วันที่เผยแพร่: {n.date}</p>
                            ),
                          })
                        }
                      >
                        อ่านเพิ่มเติม →
                      </button>
                      {n.pdfObj?.url && <a href={n.pdfObj.url} download className="bs-btn bs-btn-sm bs-btn-outline">PDF ↓</a>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div id="procurement" className="pt-4">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="bs-badge bs-badge-gold">PROCUREMENT & DOCUMENTS</span>
                <h2 className="mt-3 text-2xl font-bold text-[#0B2545] sm:text-3xl">เอกสารดาวน์โหลดและประกาศจัดซื้อจัดจ้าง</h2>
                <div className="bs-gold-bar" />
              </div>
              <a href="/admin/collections/procurements" className="bs-btn bs-btn-sm bs-btn-primary">+ ลงประกาศจัดซื้อจัดจ้าง ↗</a>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              {pills.map((p: any) => (
                <button key={p.key} type="button" onClick={() => setProcCat(p.key)} className={`bs-tab ${procCat === p.key ? 'active' : ''}`}>
                  <span>{p.label}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${procCat === p.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#475569]'}`}>{p.count}</span>
                </button>
              ))}
            </div>

            <div className="mb-5 grid gap-3 md:grid-cols-3">
              <input
                type="search"
                placeholder="ค้นหาชื่อประกาศ หรือวงเงินงบประมาณ..."
                value={procSearch}
                onChange={(e) => setProcSearch(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1D63B8] md:col-span-2"
              />
              <select
                value={procYear}
                onChange={(e) => setProcYear(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1D63B8]"
              >
                <option value="all">ทุกปีงบประมาณ</option>
                {distinctYears.map((yr: string) => <option key={yr} value={yr}>ปีงบประมาณ {yr}</option>)}
              </select>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[#475569]">
                ยังไม่มีเอกสารเผยแพร่ในหมวดหมู่นี้
              </div>
            ) : (
              <div className="bs-table-wrap">
                <table className="bs-table">
                  <thead>
                    <tr>
                      <th style={{ width: '44%' }}>ชื่อเรื่อง / เอกสาร</th>
                      <th>หมวดหมู่</th>
                      <th>วันที่</th>
                      <th className="text-right">วงเงิน (บาท)</th>
                      <th style={{ width: 210 }}>จัดการ / ดาวน์โหลด</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDocs.map((d: any) => (
                      <tr key={d.id}>
                        <td>
                          <div className="font-semibold text-[#0B2545]">{d.title}</div>
                          <div className="text-xs text-[#475569]">{d.method ? `${d.method} • ` : ''}ปีงบประมาณ {d.fiscalYear}</div>
                        </td>
                        <td><span className="bs-badge bs-badge-blue">{d.categoryLabel}</span></td>
                        <td className="whitespace-nowrap text-xs text-[#475569]">{d.date}</td>
                        <td className="whitespace-nowrap text-right font-semibold text-[#0B2545]">{d.budget}</td>
                        <td>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="bs-btn bs-btn-sm bs-btn-outline"
                              onClick={() =>
                                setModalData({
                                  title: d.title,
                                  body: (
                                    <div className="space-y-3 text-sm">
                                      <div><strong>หมวดหมู่:</strong> {d.categoryLabel} • <strong>ปีงบประมาณ:</strong> {d.fiscalYear}</div>
                                      <div><strong>วงเงิน:</strong> {d.budget} บาท</div>
                                      {d.pdfObj ? (
                                        <PdfDocumentViewer title={d.title} pdfDownloadUrl={d.pdfObj.url} pageImageUrls={d.pdfPages} />
                                      ) : d.externalUrl ? (
                                        <a href={d.externalUrl} target="_blank" rel="noopener noreferrer" className="bs-btn bs-btn-sm bs-btn-primary">เปิดลิงก์ต้นฉบับ ↗</a>
                                      ) : null}
                                    </div>
                                  ),
                                })
                              }
                            >
                              เปิดดู
                            </button>
                            {d.pdfObj?.url && <a href={d.pdfObj.url} download className="bs-btn bs-btn-sm bs-btn-primary">PDF ↓</a>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Activity Calendar */}
      <section id="calendar" className="bg-white py-16 lg:py-20">
        <div className="container-afrims">
          <div className="mb-10">
            <span className="bs-badge bs-badge-blue">ACTIVITY CALENDAR</span>
            <h2 className="mt-3 text-2xl font-bold text-[#0B2545] sm:text-3xl">ปฏิทินกิจกรรมและวันหยุดราชการ</h2>
            <div className="bs-gold-bar" />
          </div>
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="bs-card lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <button type="button" className="bs-btn bs-btn-sm bs-btn-outline" onClick={() => { setSelectedDate(null); if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1) } else setCalMonth(calMonth - 1) }}>← เดือนก่อน</button>
                <strong className="font-heading text-base text-[#0B2545]">
                  {lang === 'th' ? `${TH_MONTHS[calMonth]} พ.ศ. ${calYear + 543}` : `${EN_MONTHS[calMonth]} ${calYear}`}
                </strong>
                <button type="button" className="bs-btn bs-btn-sm bs-btn-outline" onClick={() => { setSelectedDate(null); if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1) } else setCalMonth(calMonth + 1) }}>เดือนถัดไป →</button>
              </div>
              <div className="cal-grid">
                {['อา','จ','อ','พ','พฤ','ศ','ส'].map((d) => (
                  <div key={d} className="py-1.5 text-center text-xs font-bold text-[#475569]">{d}</div>
                ))}
                {Array.from({ length: firstDow }).map((_, i) => <div key={`e-${i}`} className="cal-day empty" />)}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1
                  const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                  const dow = new Date(calYear, calMonth, day).getDay()
                  const hasHol = mappedEvents.some((e: any) => e.date === iso && e.type === 'holiday')
                  const hasEv = mappedEvents.some((e: any) => e.date === iso && e.type === 'event')
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(selectedDate === iso ? null : iso)}
                      className={`cal-day ${dow === 0 || dow === 6 ? 'weekend' : ''} ${hasHol ? 'holiday' : ''} ${hasEv ? 'has-event' : ''} ${selectedDate === iso ? 'selected' : ''}`}
                    >
                      <span>{day}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="bs-card lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#0B2545]">{selectedDate ? `กิจกรรมวันที่ ${selectedDate}` : 'กำหนดการในเดือนนี้'}</h3>
                <a href="/admin/collections/calendar-events" className="text-xs font-semibold text-[#1D63B8]">+ เพิ่มกิจกรรม ↗</a>
              </div>
              {visibleEvents.length === 0 ? (
                <p className="text-sm text-[#475569]">ยังไม่มีรายการกิจกรรมในช่วงเวลานี้</p>
              ) : (
                <div className="space-y-3">
                  {visibleEvents.map((it: any) => (
                    <div key={it.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-[#F4F7FA] p-3.5">
                      <div>
                        <div className="text-xs font-medium text-[#475569]">{it.date}</div>
                        <div className="font-semibold text-[#0B2545]">{it.title}</div>
                      </div>
                      <span className={`bs-badge ${it.type === 'holiday' ? 'bs-badge-gold' : 'bs-badge-blue'}`}>
                        {it.type === 'holiday' ? 'วันหยุด' : 'กิจกรรม'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Contact Section */}
      <section id="contact" className="bg-[#F4F7FA] py-16">
        <div className="container-afrims">
          <div className="bs-card grid gap-8 md:grid-cols-2">
            <div>
              <span className="bs-badge bs-badge-gold">CONTACT & LOCATION</span>
              <h2 className="mt-3 text-2xl font-bold text-[#0B2545]">ติดต่อสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</h2>
              <p className="mt-3 text-sm text-[#475569]">
                {siteSettings?.contactInfo?.address || '315/6 ถนนราชวิถี แขวงทุ่งพญาไท เขตราชเทวี กรุงเทพมหานคร 10400'}
              </p>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-[#EBF3FA]/70 p-4">
                <div className="font-heading text-xs font-bold uppercase text-[#1D63B8]">โทรศัพท์</div>
                <div className="mt-1 font-semibold text-[#0B2545]">{siteSettings?.contactInfo?.phone || '(66-2) 354-5309'}</div>
              </div>
              <div className="rounded-xl bg-[#EBF3FA]/70 p-4">
                <div className="font-heading text-xs font-bold uppercase text-[#1D63B8]">อีเมลสารบรรณ</div>
                <div className="mt-1 break-all font-semibold text-[#0B2545]">{siteSettings?.contactInfo?.email || 'saraban_mod0446.23@rta.mi.th'}</div>
              </div>
              <div className="rounded-xl bg-[#F4F7FA] p-4 sm:col-span-2">
                <div className="font-heading text-xs font-bold uppercase text-[#475569]">เวลาทำการราชการ</div>
                <div className="mt-1 font-semibold text-[#0B2545]">{siteSettings?.contactInfo?.officeHours || 'จันทร์ – ศุกร์ เวลา 08:30 – 16:30 น. (เว้นวันหยุดราชการ)'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 4-Column Navy Blue Footer with Military Gold Top Border */}
      <footer className="border-t-4 border-[#C59B27] bg-[#0B2545] pt-16 pb-8 text-slate-300">
        <div className="container-afrims">
          <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="font-heading text-lg font-bold text-white">สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</div>
              <div className="mt-1 text-xs text-[#E5B842]">Armed Forces Research Institute of Medical Sciences</div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {siteSettings?.contactInfo?.address || '315/6 ถนนราชวิถี แขวงทุ่งพญาไท เขตราชเทวี กรุงเทพมหานคร 10400'}
              </p>
            </div>

            <div>
              <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">เมนูลัด</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><a href="#home" className="text-slate-300 hover:text-white">หน้าหลัก</a></li>
                <li><a href="#about" className="text-slate-300 hover:text-white">เกี่ยวกับสถาบัน</a></li>
                <li><a href="#divisions" className="text-slate-300 hover:text-white">หน่วยงานภายใน & ผู้บริหาร</a></li>
                <li><a href="#news" className="text-slate-300 hover:text-white">ข่าวประชาสัมพันธ์</a></li>
                <li><a href="#procurement" className="text-slate-300 hover:text-white">ประกาศจัดซื้อจัดจ้าง</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">บริการหลัก</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><button type="button" onClick={() => jumpTo('labs', () => setLabTab('infectious'))} className="text-left text-slate-300 hover:text-white">ตรวจวินิจฉัยโรคติดเชื้อ</button></li>
                <li><button type="button" onClick={() => jumpTo('labs', () => setLabTab('health'))} className="text-left text-slate-300 hover:text-white">ตรวจสุขภาพประจำปี</button></li>
                <li><button type="button" onClick={() => jumpTo('labs', () => setLabTab('narcotics'))} className="text-left text-slate-300 hover:text-white">ตรวจวิเคราะห์สารเสพติด</button></li>
                <li><button type="button" onClick={() => jumpTo('labs', () => setLabTab('environment'))} className="text-left text-slate-300 hover:text-white">ตรวจวิเคราะห์สิ่งแวดล้อม</button></li>
                <li><button type="button" onClick={() => jumpTo('labs', () => setLabTab('manual'))} className="text-left text-slate-300 hover:text-white">คู่มือการเก็บและส่งตรวจตัวอย่าง</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">ช่องทางติดต่อ & เจ้าหน้าที่</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>โทร: {siteSettings?.contactInfo?.phone || '(66-2) 354-5309'}</li>
                <li className="break-all">อีเมล: {siteSettings?.contactInfo?.email || 'saraban_mod0446.23@rta.mi.th'}</li>
                <li className="pt-2">
                  <a href="/admin" className="inline-flex items-center gap-2 rounded-lg border border-[#C59B27] bg-[#C59B27]/15 px-3.5 py-2 text-xs font-semibold text-[#E5B842] hover:bg-[#C59B27] hover:text-[#0B2545]">
                    เข้าสู่ระบบ Admin CMS ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
            <span>© {new Date().getFullYear()} AFRIMS - Armed Forces Research Institute of Medical Sciences.</span>
            <span>PDPA Compliant • WCAG 2.1 AA • Zero Trust Admin Architecture</span>
          </div>
        </div>
      </footer>

      {/* Detail Modal */}
      {modalData && (
        <div className="modal-backdrop" onClick={() => setModalData(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-[#0B2545]">{modalData.title}</h3>
              <button type="button" onClick={() => setModalData(null)} className="bs-btn bs-btn-sm bs-btn-outline">✕</button>
            </div>
            <div className="p-6">{modalData.body}</div>
          </div>
        </div>
      )}

      {/* Special Occasion Splash Modal (ถวายพระพร / ไว้อาลัย / วันสำคัญ) */}
      {!splashDismissed && splash?.enabled && (
        <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#071930]/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border-2 border-[#C59B27] bg-[#0B2545] text-center text-white shadow-2xl">
            {splashImg?.url ? (
              <img src={splashImg.url} alt={splash.headline || 'ประกาศวันสำคัญ'} className="max-h-[70vh] w-full object-contain" />
            ) : (
              <div className="p-8 sm:p-12">
                {splash.headline && <h2 className="text-2xl font-bold text-[#E5B842] sm:text-3xl">{splash.headline}</h2>}
                {splash.subheadline && <p className="mt-3 whitespace-pre-line text-base text-slate-100">{splash.subheadline}</p>}
                {splash.organizationSignoff && <p className="mt-6 whitespace-pre-line text-sm text-slate-300">{splash.organizationSignoff}</p>}
              </div>
            )}
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {splash.actionLabel && splash.actionUrl && (
              <a href={splash.actionUrl} target="_blank" rel="noopener noreferrer" className="bs-btn border-[#C59B27] bg-white text-[#0B2545]">
                {splash.actionLabel} ↗
              </a>
            )}
            <button type="button" onClick={() => setSplashDismissed(true)} className="bs-btn bg-[#C59B27] text-[#0B2545] hover:bg-[#E5B842]">
              {splash.enterButtonText || 'เข้าสู่เว็บไซต์ →'}
            </button>
          </div>
        </div>
      )}

      {/* PDPA Cookie Banner */}
      {!cookieDismissed && (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 border-l-4 border-l-[#1D63B8] bg-white p-4 shadow-lg sm:px-6">
          <div className="text-sm text-[#475569]">
            <strong className="text-[#0B2545]">การแจ้งเตือนคุกกี้ (PDPA):</strong> เว็บไซต์นี้ใช้คุกกี้ที่จำเป็นเพื่อจดจำการตั้งค่าขนาดตัวอักษรและภาษาของคุณ
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setCookieDismissed(true)} className="bs-btn bs-btn-sm bs-btn-outline">ปฏิเสธ</button>
            <button type="button" onClick={() => setCookieDismissed(true)} className="bs-btn bs-btn-sm bs-btn-primary">ยอมรับทั้งหมด</button>
          </div>
        </div>
      )}
    </>
  )
}