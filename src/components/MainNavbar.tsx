'use client'
import React, { useState } from 'react'
import Link from 'next/link'

export function MainNavbar({ locale }: { locale: 'th' | 'en' }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const p = `/${locale}`

  // ครบทั้ง 8 เมนูหลัก และ 21 หน้าย่อย ตามเว็บไซต์เดิม afrims.go.th
  const menus = [
    { label: locale === 'th' ? 'หน้าหลัก' : 'Home', href: p },
    {
      label: locale === 'th' ? 'เกี่ยวกับเรา' : 'About Us',
      items: [
        { label: 'ประวัติความเป็นมา', href: `${p}/about/history` },
        { label: 'โครงสร้างองค์กร', href: `${p}/about/structure` },
        { label: 'วิสัยทัศน์ พันธกิจ ยุทธศาสตร์', href: `${p}/about/vision` },
        { label: 'วัฒนธรรมองค์กร คำขวัญ', href: `${p}/about/culture` },
      ],
    },
    {
      label: locale === 'th' ? 'ผู้บริหาร' : 'Executives',
      items: [
        { label: 'ผู้บังคับบัญชา', href: `${p}/executives/current` },
        { label: 'ทำเนียบผู้บังคับบัญชา', href: `${p}/executives/directory` },
      ],
    },
    {
      label: locale === 'th' ? 'หน่วยงานภายใน' : 'Divisions',
      items: [
        { label: 'กองอำนวยการ', href: `${p}/divisions/admin` },
        { label: 'กองวิจัย', href: `${p}/divisions/research` },
        { label: 'กองวิเคราะห์', href: `${p}/divisions/analysis` },
        { label: 'หน่วยงานอื่น ๆ', href: `${p}/divisions/others` },
      ],
    },
    {
      label: locale === 'th' ? 'การตรวจทางห้องปฏิบัติการ' : 'Lab Services',
      items: [
        { label: 'การตรวจวินิจฉัยโรคติดเชื้อ', href: `${p}/labs/infectious` },
        { label: 'การตรวจสุขภาพประจำปี', href: `${p}/labs/health` },
        { label: 'การตรวจวิเคราะห์สารเสพติด', href: `${p}/labs/narcotics` },
        { label: 'การตรวจวิเคราะห์สิ่งแวดล้อม', href: `${p}/labs/environment` },
        { label: 'คู่มือการเก็บ และส่งตรวจ ตัวอย่างทางห้องปฏิบัติการ', href: `${p}/labs/manual` },
      ],
    },
    {
      label: locale === 'th' ? 'ประกาศจัดซื้อจัดจ้าง' : 'Procurement',
      items: [
        { label: 'ประกาศแผนจัดซื้อจัดจ้าง', href: `${p}/procurement?cat=plan` },
        { label: 'ประกาศร่างขอบเขตงาน', href: `${p}/procurement?cat=tor` },
        { label: 'ประกาศเชิญชวน', href: `${p}/procurement?cat=invitation` },
        { label: 'ประกาศราคากลาง', href: `${p}/procurement?cat=median_price` },
        { label: 'ประกาศผู้ชนะการเสนอราคา', href: `${p}/procurement?cat=winner` },
        { label: 'ข้อมูลสาระสำคัญในสัญญา', href: `${p}/procurement?cat=contract` },
      ],
    },
    { label: locale === 'th' ? 'ปฏิทินกิจกรรม' : 'Calendar', href: `${p}/calendar` },
    { label: locale === 'th' ? 'ติดต่อเรา' : 'Contact', href: `${p}/contact` },
  ]

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-afrims-gold bg-afrims text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href={p} className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-afrims-gold bg-afrims-dark font-bold text-afrims-goldBright">
            AFRIMS
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold md:text-base">สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</div>
            <div className="text-[11px] text-emerald-100/80">Armed Forces Research Institute of Medical Sciences</div>
          </div>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="เมนูหลัก">
          {menus.map((m) =>
            m.items ? (
              <div key={m.label} className="group relative">
                <button
                  type="button"
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-emerald-50 hover:bg-afrims-light hover:text-afrims-goldBright"
                >
                  {m.label} ▾
                </button>
                <div className="invisible absolute left-0 top-full z-50 min-w-[250px] rounded-lg border border-afrims-gold/40 bg-afrims-dark p-1.5 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                  {m.items.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className="block rounded-md px-3 py-2 text-xs text-emerald-50 hover:bg-afrims-light hover:text-afrims-goldBright"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={m.label}
                href={m.href!}
                className="rounded-lg px-2.5 py-2 text-xs font-medium text-emerald-50 hover:bg-afrims-light hover:text-afrims-goldBright"
              >
                {m.label}
              </Link>
            ),
          )}
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg border border-afrims-gold/50 bg-afrims-light px-3 py-1.5 text-sm xl:hidden"
        >
          ☰
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[75vh] overflow-y-auto border-t border-white/15 bg-afrims-dark px-4 py-3 xl:hidden">
          {menus.map((m) =>
            m.items ? (
              <div key={m.label} className="py-1.5">
                <div className="text-xs font-bold uppercase text-afrims-goldBright">{m.label}</div>
                {m.items.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-1.5 pl-3 text-xs text-emerald-50 hover:text-afrims-goldBright"
                  >
                    • {sub.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link
                key={m.label}
                href={m.href!}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-xs font-semibold text-white hover:text-afrims-goldBright"
              >
                {m.label}
              </Link>
            ),
          )}
        </div>
      )}
    </header>
  )
}
