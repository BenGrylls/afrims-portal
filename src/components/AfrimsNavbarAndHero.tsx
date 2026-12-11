'use client'
import React, { useState } from 'react'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'

const LAB_CAT_LABELS: Record<string, string> = {
  infectious: 'การตรวจวินิจฉัยโรคติดเชื้อ',
  health: 'การตรวจสุขภาพประจำปี',
  narcotics: 'การตรวจวิเคราะห์สารเสพติด',
  environment: 'การตรวจวิเคราะห์สิ่งแวดล้อม',
  manual: 'คู่มือการเก็บ และส่งตรวจ ตัวอย่างทางห้องปฏิบัติการ',
}

const PROC_CAT_MAP: Record<string, string> = {
  plan: 'แผนจัดซื้อจัดจ้าง',
  tor: 'ร่างขอบเขตงาน (TOR)',
  invitation: 'ประกาศเชิญชวน',
  median_price: 'ประกาศราคากลาง',
  winner: 'ประกาศผู้ชนะการเสนอราคา',
  contract: 'ข้อมูลสาระสำคัญในสัญญา',
  newsletter: 'สื่อประชาสัมพันธ์/จดหมายข่าว',
}

export function AfrimsNavbarAndHero(props: any) {
  const {
    lang = 'th',
    setLang = () => {},
    fontSize = 'md',
    applyFont = () => {},
    highContrast = false,
    toggleContrast = () => {},
    siteSettings,
    labTab = 'infectious',
    setLabTab = () => {},
    setProcCat = () => {},
    setAboutTab = () => {},
    setExecTab = () => {},
    setDivTab = () => {},
    setModalData = () => {},
    cmsProjects = [],
    cmsReports = [],
    cmsExtLinks = [],
    cmsCalendar = [],
  } = props

  const [showBanner, setShowBanner] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  const dbLabs = props.dbLabs || props.cmsLabArticles || []
  const dbDocs = props.dbDocs || props.cmsProcurements || []

  const jumpTo = (sectionId: string, cb?: () => void) => {
    if (cb) cb()
    setMobileOpen(false)
    if (props.jumpTo) {
      props.jumpTo(sectionId, cb)
    } else {
      setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 30)
    }
  }

  const heroEyebrow = siteSettings?.hero?.eyebrow || 'กรมแพทย์ทหารบก • สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร'
  const heroTitle = siteSettings?.hero?.headline || 'เป็นเลิศด้านการวิจัยทางการแพทย์ทหาร และบริการตรวจวิเคราะห์มาตรฐานสากล'
  const heroSub = siteSettings?.hero?.subheadline || 'มุ่งมั่นศึกษาวิจัยโรคติดเชื้อ ให้บริการตรวจทางห้องปฏิบัติการทางการแพทย์ และเผยแพร่ข้อมูลข่าวสารภาครัฐอย่างโปร่งใส'
  const heroMediaObj = typeof siteSettings?.hero?.mediaAttachment?.uploadedMedia === 'object' ? siteSettings.hero.mediaAttachment.uploadedMedia : null
  const heroVideoUrl = siteSettings?.hero?.mediaAttachment?.externalVideoUrl

  const filteredLabs = dbLabs.filter((a: any) => (a.category || a.subPageCategory) === labTab)

  return (
    <>
      {/* 1. Top Utility Bar (#0B2545 Navy Blue) */}
      <div className="bg-[#0B2545] text-slate-100 text-xs border-b border-[#C59B27]/40">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span>{lang === 'th' ? 'เว็บไซต์หน่วยงานภาครัฐ (.go.th) • มาตรฐาน WCAG 2.1 AA' : 'Official Government Portal (.go.th) • WCAG 2.1 AA'}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex bg-white/10 rounded-md p-0.5 gap-0.5">
              <button type="button" onClick={() => applyFont('sm')} className={`px-2 py-0.5 rounded text-[11px] font-semibold ${fontSize === 'sm' ? 'bg-[#C59B27] text-[#0B2545]' : 'text-white hover:bg-white/15'}`}>ก−</button>
              <button type="button" onClick={() => applyFont('md')} className={`px-2 py-0.5 rounded text-[11px] font-semibold ${fontSize === 'md' ? 'bg-[#C59B27] text-[#0B2545]' : 'text-white hover:bg-white/15'}`}>ก</button>
              <button type="button" onClick={() => applyFont('lg')} className={`px-2 py-0.5 rounded text-[11px] font-semibold ${fontSize === 'lg' ? 'bg-[#C59B27] text-[#0B2545]' : 'text-white hover:bg-white/15'}`}>ก+</button>
            </div>
            <button type="button" onClick={toggleContrast} className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${highContrast ? 'bg-[#C59B27] text-[#0B2545] border-[#C59B27]' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'}`}>
              {lang === 'th' ? 'สีตัดกันสูง' : 'High Contrast'}
            </button>
            <div className="inline-flex bg-white/10 rounded-md p-0.5 gap-0.5">
              <button type="button" onClick={() => setLang('th')} className={`px-2 py-0.5 rounded text-[11px] font-semibold ${lang === 'th' ? 'bg-[#1D63B8] text-white' : 'text-white'}`}>TH</button>
              <button type="button" onClick={() => setLang('en')} className={`px-2 py-0.5 rounded text-[11px] font-semibold ${lang === 'en' ? 'bg-[#1D63B8] text-white' : 'text-white'}`}>EN</button>
            </div>
            <a href="/admin" className="px-2.5 py-1 rounded-md bg-[#C59B27]/20 border border-[#C59B27] text-[#fde047] font-semibold hover:bg-[#C59B27]/30 no-underline">
              🔒 {lang === 'th' ? 'สำหรับเจ้าหน้าที่ (Admin)' : 'Staff Admin'}
            </a>
          </div>
        </div>
      </div>

      {/* 2. Announcement Banner */}
      {showBanner && siteSettings?.announcementBanner?.enabled && siteSettings?.announcementBanner?.message && (
        <div className="bg-[#FFFBEB] border-b border-[#C59B27]/40 text-[#1E293B] text-sm">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
            <div>
              <span className="bg-[#0B2545] text-[#C59B27] text-xs font-bold px-2.5 py-0.5 rounded-full mr-2">ประกาศ</span>
              <span>{siteSettings.announcementBanner.message}</span>
              {siteSettings.announcementBanner.externalUrl && (
                <a href={siteSettings.announcementBanner.externalUrl} target="_blank" rel="noopener noreferrer" className="ml-2 font-semibold text-[#1D63B8] underline">อ่านเพิ่มเติม ↗</a>
              )}
            </div>
            <button type="button" onClick={() => setShowBanner(false)} className="w-7 h-7 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100">✕</button>
          </div>
        </div>
      )}

      {/* 3. Sticky Navbar (Bigspring Light — White Surface + #0B2545 Brand + #1D63B8 CTA) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b-2 border-[#C59B27] shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <a href="#home" className="flex items-center gap-3 no-underline group">
              <div className="w-11 h-11 rounded-xl bg-[#0B2545] border-2 border-[#C59B27] flex items-center justify-center text-[#C59B27] shrink-0 shadow-sm">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </div>
              <div>
                <div className="text-base font-bold text-[#0B2545] leading-tight">สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</div>
                <div className="text-xs text-[#475569] font-medium">Armed Forces Research Institute of Medical Sciences (AFRIMS)</div>
              </div>
            </a>

            <nav className="hidden xl:flex items-center gap-1" aria-label="เมนูหลัก">
              <a href="#home" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] hover:text-[#1D63B8] hover:bg-[#F4F7FA] no-underline">หน้าหลัก</a>

              <div className="relative group">
                <button type="button" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] group-hover:text-[#1D63B8] group-hover:bg-[#F4F7FA] inline-flex items-center gap-1">เกี่ยวกับเรา ▾</button>
                <div className="absolute left-0 top-full pt-1 hidden group-hover:block z-50">
                  <div className="w-60 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 flex flex-col gap-0.5">
                    <button type="button" onClick={() => jumpTo('about', () => setAboutTab('history'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">ประวัติความเป็นมา</button>
                    <button type="button" onClick={() => jumpTo('about', () => setAboutTab('structure'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">โครงสร้างองค์กร</button>
                    <button type="button" onClick={() => jumpTo('about', () => setAboutTab('vision'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">วิสัยทัศน์ พันธกิจ ยุทธศาสตร์</button>
                    <button type="button" onClick={() => jumpTo('about', () => setAboutTab('culture'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">วัฒนธรรมองค์กร คำขวัญ</button>
                  </div>
                </div>
              </div>

              <div className="relative group">
                <button type="button" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] group-hover:text-[#1D63B8] group-hover:bg-[#F4F7FA] inline-flex items-center gap-1">ผู้บริหาร ▾</button>
                <div className="absolute left-0 top-full pt-1 hidden group-hover:block z-50">
                  <div className="w-56 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 flex flex-col gap-0.5">
                    <button type="button" onClick={() => jumpTo('executives', () => setExecTab('current'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">ผู้บังคับบัญชา</button>
                    <button type="button" onClick={() => jumpTo('executives', () => setExecTab('directory'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">ทำเนียบผู้บังคับบัญชา</button>
                  </div>
                </div>
              </div>

              <div className="relative group">
                <button type="button" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] group-hover:text-[#1D63B8] group-hover:bg-[#F4F7FA] inline-flex items-center gap-1">หน่วยงานภายใน ▾</button>
                <div className="absolute left-0 top-full pt-1 hidden group-hover:block z-50">
                  <div className="w-56 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 flex flex-col gap-0.5">
                    <button type="button" onClick={() => jumpTo('divisions', () => setDivTab('admin'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">กองอำนวยการ</button>
                    <button type="button" onClick={() => jumpTo('divisions', () => setDivTab('research'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">กองวิจัย</button>
                    <button type="button" onClick={() => jumpTo('divisions', () => setDivTab('analysis'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">กองวิเคราะห์</button>
                    <button type="button" onClick={() => jumpTo('divisions', () => setDivTab('others'))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">หน่วยงานอื่น ๆ</button>
                  </div>
                </div>
              </div>

              <div className="relative group">
                <button type="button" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] group-hover:text-[#1D63B8] group-hover:bg-[#F4F7FA] inline-flex items-center gap-1">บริการห้องปฏิบัติการ ▾</button>
                <div className="absolute left-0 top-full pt-1 hidden group-hover:block z-50">
                  <div className="w-72 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 flex flex-col gap-0.5">
                    {Object.entries(LAB_CAT_LABELS).map(([k, lbl]) => (
                      <button key={k} type="button" onClick={() => jumpTo('labs', () => setLabTab(k))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">{lbl}</button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative group">
                <button type="button" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] group-hover:text-[#1D63B8] group-hover:bg-[#F4F7FA] inline-flex items-center gap-1">จัดซื้อจัดจ้าง ▾</button>
                <div className="absolute left-0 top-full pt-1 hidden group-hover:block z-50">
                  <div className="w-64 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 flex flex-col gap-0.5">
                    {Object.entries(PROC_CAT_MAP).map(([code, lbl]) => (
                      <button key={code} type="button" onClick={() => jumpTo('procurement', () => setProcCat(code))} className="text-left px-3 py-2 rounded-lg text-sm text-[#1E293B] hover:bg-[#EBF3FA] hover:text-[#1D63B8]">{lbl}</button>
                    ))}
                  </div>
                </div>
              </div>

              <a href="#calendar" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#1E293B] hover:text-[#1D63B8] hover:bg-[#F4F7FA] no-underline">ปฏิทิน</a>
            </nav>

            <div className="hidden sm:flex items-center gap-2.5">
              <a href="#contact" className="px-4 py-2 rounded-xl bg-[#1D63B8] hover:bg-[#0B2545] text-white text-sm font-semibold shadow-sm transition-colors no-underline">
                ติดต่อหน่วยงาน
              </a>
            </div>

            <button type="button" onClick={() => setMobileOpen(!mobileOpen)} className="xl:hidden p-2 rounded-lg border border-slate-200 text-[#0B2545]">☰</button>
          </div>

          {mobileOpen && (
            <div className="xl:hidden py-3 border-t border-slate-200 flex flex-col gap-1">
              <button type="button" onClick={() => jumpTo('labs')} className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#0B2545] hover:bg-[#F4F7FA]">การตรวจทางห้องปฏิบัติการ (5 หมวด)</button>
              <button type="button" onClick={() => jumpTo('projects')} className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#0B2545] hover:bg-[#F4F7FA]">โครงการเด่นและรายงานประจำปี</button>
              <button type="button" onClick={() => jumpTo('about')} className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#0B2545] hover:bg-[#F4F7FA]">เกี่ยวกับเรา / ผู้บริหาร / หน่วยงานภายใน</button>
              <button type="button" onClick={() => jumpTo('procurement')} className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#0B2545] hover:bg-[#F4F7FA]">ประกาศจัดซื้อจัดจ้าง (7 หมวด)</button>
              <button type="button" onClick={() => jumpTo('calendar')} className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#0B2545] hover:bg-[#F4F7FA]">ปฏิทินกิจกรรมและติดต่อเรา</button>
            </div>
          )}
        </div>
      </header>

      {/* 4. Split 2-Column Hero Section (Bigspring Light #F4F7FA -> #EBF3FA) */}
      <section id="home" className="bg-gradient-to-br from-[#F4F7FA] via-white to-[#EBF3FA] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF3FA] border border-[#C59B27]/60 text-[#1D63B8] text-xs font-bold mb-4">
              <span className="w-2 h-2 rounded-full bg-[#C59B27]" />
              {heroEyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0B2545] leading-tight mb-4">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed mb-8 max-w-2xl">
              {heroSub}
            </p>
            <div className="flex flex-wrap gap-3.5">
              <a href="#labs" className="px-6 py-3 rounded-xl bg-[#1D63B8] hover:bg-[#0B2545] text-white font-semibold text-sm shadow-sm transition-colors no-underline">
                บริการตรวจทางห้องปฏิบัติการ →
              </a>
              <a href="#procurement" className="px-6 py-3 rounded-xl bg-white hover:bg-[#F4F7FA] text-[#0B2545] border border-slate-300 font-semibold text-sm shadow-sm transition-colors no-underline">
                ค้นหาประกาศจัดซื้อจัดจ้าง
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border-2 border-[#C59B27]/40 p-6 shadow-sm">
              {heroMediaObj?.url || heroVideoUrl ? (
                <div className="mb-5 rounded-xl overflow-hidden">
                  <SafeVideoEmbed videoUrl={heroVideoUrl} uploadedFileUrl={heroMediaObj?.url} mimeType={heroMediaObj?.mimeType} title={heroTitle} />
                </div>
              ) : (
                <div className="mb-5 rounded-xl bg-gradient-to-r from-[#0B2545] to-[#1D63B8] p-6 text-white relative overflow-hidden">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#C59B27] mb-1">AFRIMS PORTAL</div>
                  <div className="text-lg font-bold">ศูนย์กลางข้อมูลวิชาการและบริการทางการแพทย์ทหาร</div>
                  <div className="text-xs text-slate-200 mt-1">เชื่อมต่อฐานข้อมูล PostgreSQL & Payload CMS แบบ Real-time</div>
                </div>
              )}

              <div className="text-xs font-bold uppercase tracking-wider text-[#0B2545] mb-3 pb-2 border-b border-[#C59B27]/40">
                ภาพรวมข้อมูลในระบบฐานข้อมูล
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F4F7FA] rounded-xl p-3.5 border border-slate-200">
                  <div className="text-2xl font-bold text-[#0B2545]">{dbDocs.length}</div>
                  <div className="text-xs text-[#475569] mt-0.5">ประกาศจัดซื้อจัดจ้างและข่าว</div>
                </div>
                <div className="bg-[#F4F7FA] rounded-xl p-3.5 border border-slate-200">
                  <div className="text-2xl font-bold text-[#1D63B8]">{cmsProjects.length + cmsReports.length}</div>
                  <div className="text-xs text-[#475569] mt-0.5">โครงการเด่นและรายงาน</div>
                </div>
                <div className="bg-[#F4F7FA] rounded-xl p-3.5 border border-slate-200">
                  <div className="text-2xl font-bold text-[#0B2545]">{dbLabs.length}</div>
                  <div className="text-xs text-[#475569] mt-0.5">รายการบริการห้องปฏิบัติการ</div>
                </div>
                <div className="bg-[#F4F7FA] rounded-xl p-3.5 border border-slate-200">
                  <div className="text-2xl font-bold text-[#C59B27]">{cmsCalendar.length}</div>
                  <div className="text-xs text-[#475569] mt-0.5">กิจกรรมในปฏิทินสถาบัน</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Feature / Laboratory Service Grid (Hover #C59B27 Gold Border) */}
      <section id="labs" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1D63B8] mb-1">LABORATORY SERVICES</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545] inline-block pb-2 border-b-2 border-[#C59B27]">
              การตรวจทางห้องปฏิบัติการ
            </h2>
            <p className="text-sm sm:text-base text-[#475569] mt-2 max-w-3xl">
              บริการตรวจวินิจฉัยและวิเคราะห์ทางห้องปฏิบัติการทางการแพทย์มาตรฐานสากล แยกตาม 5 หมวดบริการหลัก
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8 pb-3 border-b border-slate-200">
            {Object.entries(LAB_CAT_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLabTab(key)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  labTab === key
                    ? 'bg-[#1D63B8] text-white border-[#1D63B8] shadow-sm'
                    : 'bg-[#F4F7FA] text-[#475569] border-slate-200 hover:border-[#C59B27] hover:text-[#0B2545]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredLabs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-[#F4F7FA] p-8 text-center text-[#475569]">
              <p className="mb-3">ยังไม่มีรายการในหมวด &ldquo;{LAB_CAT_LABELS[labTab]}&rdquo;</p>
              <a href="/admin/collections/lab-articles" className="inline-flex px-4 py-2 rounded-lg bg-[#1D63B8] text-white text-xs font-semibold no-underline">
                + เพิ่มบริการตรวจใน Admin CMS ↗
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredLabs.map((item: any) => {
                const upMedia = item.uploadedMedia || (typeof item.mediaAttachment?.uploadedMedia === 'object' ? item.mediaAttachment.uploadedMedia : null)
                const pdfDoc = item.pdfDoc || (typeof item.pdfDocument === 'object' ? item.pdfDocument : null)
                const videoUrl = item.videoUrl || item.mediaAttachment?.externalVideoUrl
                const feeTable = item.feeTable || item.feeRates

                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-xl border border-slate-200 hover:border-[#C59B27] p-6 shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-11 h-11 rounded-full bg-[#EBF3FA] text-[#1D63B8] flex items-center justify-center font-bold mb-4 border border-[#C59B27]/30">
                        🔬
                      </div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EBF3FA] text-[#1D63B8] mb-2">
                        {item.dept || item.department || LAB_CAT_LABELS[labTab]}
                      </span>
                      <h3 className="text-lg font-bold text-[#0B2545] mb-2">{item.title}</h3>
                      <p className="text-sm text-[#475569] mb-4">{item.summary}</p>
                      <SafeVideoEmbed videoUrl={videoUrl} uploadedFileUrl={upMedia?.url} mimeType={upMedia?.mimeType} title={item.title} />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          setModalData({
                            title: item.title,
                            body: (
                              <div className="space-y-3 text-sm text-[#1E293B]">
                                <div className="whitespace-pre-line">{item.detailsText || item.summary}</div>
                                {Array.isArray(feeTable) && feeTable.length > 0 && (
                                  <div className="overflow-x-auto rounded-xl border border-slate-200 mt-3">
                                    <table className="w-full text-sm">
                                      <thead className="bg-[#F4F7FA] text-[#0B2545]">
                                        <tr><th className="p-3 text-left">รายการทดสอบ</th><th className="p-3 text-right">อัตราค่าบริการ</th></tr>
                                      </thead>
                                      <tbody>
                                        {feeTable.map((f: any, idx: number) => (
                                          <tr key={idx} className="border-t border-slate-200">
                                            <td className="p-3">{f.testItem}</td>
                                            <td className="p-3 text-right font-bold text-[#1D63B8]">{f.price}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                                {pdfDoc?.url && <PdfDocumentViewer title={item.title} pdfDownloadUrl={pdfDoc.url} pageImageUrls={item.pdfPages || item.renderedPdfPageUrls} />}
                              </div>
                            ),
                          })
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-[#1D63B8] hover:bg-[#0B2545] text-white text-xs font-semibold"
                      >
                        ดูรายละเอียด / อัตราค่าบริการ
                      </button>
                      {(item.externalUrl || item.externalLink) && (
                        <a href={item.externalUrl || item.externalLink} target="_blank" rel="noopener noreferrer" className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-[#0B2545] text-xs font-semibold no-underline">
                          ลิงก์ภายนอก ↗
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. Featured Projects & Annual Reports Grid */}
      <section id="projects" className="py-16 lg:py-20 bg-[#F4F7FA] border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <div className="text-xs font-bold uppercase tracking-wider text-[#1D63B8] mb-1">FEATURED PROJECTS & REPORTS</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545] inline-block pb-2 border-b-2 border-[#C59B27]">
              โครงการเด่นและรายงานประจำปี
            </h2>
          </div>

          {cmsProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-[#475569] mb-8">
              <p className="mb-3">ยังไม่มีรายการโครงการเด่นในฐานข้อมูล</p>
              <a href="/admin/collections/projects-and-reports" className="inline-flex px-4 py-2 rounded-lg bg-[#1D63B8] text-white text-xs font-semibold no-underline">
                + เพิ่มโครงการเด่นใน Admin CMS ↗
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {cmsProjects.map((p: any) => (
                <article key={p.id} className="bg-white rounded-xl border border-slate-200 hover:border-[#C59B27] p-5 shadow-sm transition-all flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-full bg-[#EBF3FA] text-[#1D63B8] flex items-center justify-center font-bold text-sm mb-3">
                      ★
                    </div>
                    {p.tag && <span className="text-[11px] font-bold uppercase tracking-wider text-[#C59B27]">{p.tag}</span>}
                    <h3 className="text-base font-bold text-[#0B2545] mt-1 mb-2">{p.title}</h3>
                    {p.summary && <p className="text-xs text-[#475569] leading-relaxed">{p.summary}</p>}
                  </div>
                  {p.externalUrl && (
                    <a href={p.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-semibold text-[#1D63B8] hover:underline">
                      เปิดดูโครงการ ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}

          {cmsReports.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {cmsReports.map((r: any) => {
                const pdfObj = typeof r.pdfFile === 'object' ? r.pdfFile : null
                return (
                  <div key={r.id} className="bg-white rounded-xl border border-slate-200 hover:border-[#C59B27] p-4 shadow-sm flex items-center gap-4">
                    <div className="w-14 h-18 rounded-lg bg-[#0B2545] text-[#C59B27] border border-[#C59B27] flex flex-col items-center justify-center font-bold text-xs shrink-0 py-3">
                      <span>รายงาน</span>
                      <span>{r.tag || 'PDF'}</span>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-sm text-[#0B2545] mb-2">{r.title}</div>
                      <button
                        type="button"
                        onClick={() =>
                          setModalData({
                            title: r.title,
                            body: (
                              <div>
                                {r.summary && <p className="mb-3">{r.summary}</p>}
                                {pdfObj?.url && <PdfDocumentViewer title={r.title} pdfDownloadUrl={pdfObj.url} pageImageUrls={r.renderedPdfPageUrls} />}
                              </div>
                            ),
                          })
                        }
                        className="px-3 py-1 rounded-lg bg-[#EBF3FA] text-[#1D63B8] text-xs font-semibold hover:bg-[#1D63B8] hover:text-white transition-colors"
                      >
                        เปิดอ่านรายงาน
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {cmsExtLinks.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-200">
              {cmsExtLinks.map((l: any) => (
                <a
                  key={l.id}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#C59B27] text-xs font-semibold text-[#0B2545] no-underline shadow-sm"
                >
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default AfrimsNavbarAndHero