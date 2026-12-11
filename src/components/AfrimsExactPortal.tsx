'use client'
import React, { useState } from 'react'
import { AfrimsNavbarAndHero } from './AfrimsNavbarAndHero'
import { AfrimsPortalSections } from './AfrimsPortalSections'

const PROC_CAT_MAP: Record<string, string> = {
  plan: 'แผนจัดซื้อจัดจ้าง',
  tor: 'ร่างขอบเขตงาน (TOR)',
  invitation: 'ประกาศเชิญชวน',
  median_price: 'ประกาศราคากลาง',
  winner: 'ประกาศผู้ชนะการเสนอราคา',
  contract: 'ข้อมูลสาระสำคัญในสัญญา',
  newsletter: 'สื่อประชาสัมพันธ์/จดหมายข่าว',
}

export function AfrimsExactPortal({
  initialLocale = 'th',
  siteSettings,
  aboutPages,
  cmsLabArticles = [],
  cmsProcurements = [],
  cmsProjects = [],
  cmsReports = [],
  cmsExtLinks = [],
  cmsExecs = [],
  cmsDivisions = [],
  cmsCalendar = [],
}: any) {
  const now = new Date()
  const [lang, setLang] = useState<'th' | 'en'>(initialLocale === 'en' ? 'en' : 'th')
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [highContrast, setHighContrast] = useState(false)
  const [showBanner, setShowBanner] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cookieDismissed, setCookieDismissed] = useState(false)
  const [splashDismissed, setSplashDismissed] = useState(false)

  const [labTab, setLabTab] = useState('infectious')
  const [procCat, setProcCat] = useState('all')
  const [procYear, setProcYear] = useState('all')
  const [procSearch, setProcSearch] = useState('')
  const [aboutTab, setAboutTab] = useState('history')
  const [execTab, setExecTab] = useState('current')
  const [divTab, setDivTab] = useState('admin')

  const [calYear, setCalYear] = useState(now.getFullYear())
  const [calMonth, setCalMonth] = useState(now.getMonth())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [modalData, setModalData] = useState<{ title: string; body: React.ReactNode } | null>(null)

  const applyFont = (sz: 'sm' | 'md' | 'lg') => {
    setFontSize(sz)
    document.documentElement.classList.remove('font-sm', 'font-lg')
    if (sz === 'sm') document.documentElement.classList.add('font-sm')
    if (sz === 'lg') document.documentElement.classList.add('font-lg')
  }

  const toggleContrast = () => {
    const next = !highContrast
    setHighContrast(next)
    document.body.classList.toggle('high-contrast', next)
  }

  const jumpTo = (sectionId: string, cb?: () => void) => {
    if (cb) cb()
    setMobileOpen(false)
    setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 30)
  }

  const dbLabs = cmsLabArticles.map((a: any) => ({
    id: String(a.id),
    category: a.subPageCategory,
    title: a.title,
    date: a.updatedAt ? new Date(a.updatedAt).toLocaleDateString('th-TH') : '-',
    dept: a.department || '',
    summary: a.summary || '',
    detailsText: a.detailsText || a.summary || '',
    feeTable: a.feeRates,
    externalUrl: a.externalLink,
    videoUrl: a.mediaAttachment?.externalVideoUrl,
    uploadedMedia: typeof a.mediaAttachment?.uploadedMedia === 'object' ? a.mediaAttachment.uploadedMedia : null,
    pdfDoc: typeof a.pdfDocument === 'object' ? a.pdfDocument : null,
    pdfPages: a.renderedPdfPageUrls,
  }))

  const dbDocs = cmsProcurements.map((d: any) => ({
    id: String(d.id),
    title: d.title,
    catCode: d.category,
    categoryLabel: PROC_CAT_MAP[d.category] || d.category,
    fiscalYear: String(d.fiscalYear || ''),
    date: d.publishedDate ? new Date(d.publishedDate).toLocaleDateString('th-TH') : '-',
    budget: d.budgetAmount || '-',
    method: d.procurementMethod || '',
    pdfObj: typeof d.pdfFile === 'object' ? d.pdfFile : null,
    pdfPages: d.renderedPdfPageUrls,
    externalUrl: d.externalUrl,
  }))

  const distinctYears = Array.from(new Set(dbDocs.map((d: any) => d.fiscalYear).filter(Boolean))).sort().reverse() as string[]

  const filteredDocs = dbDocs.filter((d: any) => {
    const matchCat = procCat === 'all' || d.catCode === procCat
    const matchYr = procYear === 'all' || d.fiscalYear === procYear
    const q = procSearch.trim().toLowerCase()
    const matchQ = !q || d.title.toLowerCase().includes(q) || d.budget.toLowerCase().includes(q)
    return matchCat && matchYr && matchQ
  })

  const pills = [
    { key: 'all', label: 'ทั้งหมด', count: dbDocs.length },
    ...Object.entries(PROC_CAT_MAP).map(([code, label]) => ({
      key: code,
      label,
      count: dbDocs.filter((d: any) => d.catCode === code).length,
    })),
  ]

  const isMourning = Boolean(siteSettings?.splashModal?.mourningMode)

  return (
    <div style={isMourning ? { filter: 'grayscale(85%)' } : undefined}>
      <AfrimsNavbarAndHero
        lang={lang} setLang={setLang}
        fontSize={fontSize} applyFont={applyFont}
        highContrast={highContrast} toggleContrast={toggleContrast}
        showBanner={showBanner} setShowBanner={setShowBanner}
        mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}
        jumpTo={jumpTo}
        siteSettings={siteSettings}
        aboutPages={aboutPages} aboutTab={aboutTab} setAboutTab={setAboutTab}
        divTab={divTab} setDivTab={setDivTab} cmsDivisions={cmsDivisions}
        cmsExecs={cmsExecs} execTab={execTab} setExecTab={setExecTab}
        labTab={labTab} setLabTab={setLabTab} dbLabs={dbLabs}
        dbDocs={dbDocs} cmsProjects={cmsProjects} cmsReports={cmsReports}
        cmsExtLinks={cmsExtLinks} cmsCalendar={cmsCalendar}
        setProcCat={setProcCat} procMap={PROC_CAT_MAP}
        setModalData={setModalData}
      />

      <AfrimsPortalSections
        lang={lang}
        dbDocs={dbDocs} pills={pills}
        procCat={procCat} setProcCat={setProcCat}
        procYear={procYear} setProcYear={setProcYear}
        procSearch={procSearch} setProcSearch={setProcSearch}
        distinctYears={distinctYears} filteredDocs={filteredDocs}
        cmsCalendar={cmsCalendar}
        calYear={calYear} setCalYear={setCalYear}
        calMonth={calMonth} setCalMonth={setCalMonth}
        selectedDate={selectedDate} setSelectedDate={setSelectedDate}
        siteSettings={siteSettings}
        modalData={modalData} setModalData={setModalData}
        cookieDismissed={cookieDismissed} setCookieDismissed={setCookieDismissed}
        splashDismissed={splashDismissed} setSplashDismissed={setSplashDismissed}
        jumpTo={jumpTo} setLabTab={setLabTab}
      />
    </div>
  )
}