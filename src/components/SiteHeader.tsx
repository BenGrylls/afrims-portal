'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { A11yControls } from './A11yControls'
import { LangSwitch } from './LangSwitch'
import { Logo } from './Logo'
import type { NavGroup } from '@/lib/site'

interface Props {
  locale: 'th' | 'en'
  nav: NavGroup[]
  logoUrl?: string | null
  ctaHref: string
  labels: Record<string, string>
}

export function SiteHeader({ locale, nav, logoUrl, ctaHref, labels }: Props) {
  const pathname = usePathname() || ''
  const [openId, setOpenId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)

  // ปิดเมนูเมื่อเปลี่ยนหน้า
  useEffect(() => {
    setOpenId(null)
    setMobileOpen(false)
  }, [pathname])

  // ล็อกการเลื่อนพื้นหลังเมื่อเปิดเมนูมือถือ/iPad
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  // ปิดด้วย Escape และคลิกนอกเมนู
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenId(null)
        setMobileOpen(false)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenId(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  const isHome = (href: string) => pathname === href || pathname === `${href}/`
  const isIn = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const groupActive = (g: NavGroup) =>
    g.id === 'home' ? isHome(g.href!) : g.href ? isIn(g.href) : (g.children || []).some((c) => isIn(c.href))

  const topLink =
    'inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap px-2.5 xl:px-3.5 font-heading text-[0.9rem] xl:text-[0.95rem] font-medium text-dark-fg no-underline transition-colors hover:bg-white/10 aria-[current=page]:bg-white/15 data-[active=true]:shadow-[inset_0_-4px_0_rgb(var(--c-accent))]'

  return (
    <>
      {/* แถบด้านบน: บริบทหน่วยงาน + เครื่องมือการเข้าถึง + ภาษา */}
      <div className="border-b border-line bg-tint">
        <div className="container-site flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1.5">
          <p className="hidden text-[0.9375rem] text-muted sm:block">{labels.govSite}</p>
          <div className="ml-auto flex flex-wrap items-center gap-2 sm:gap-3">
            <A11yControls
              labels={{
                group: labels.fontSize,
                smaller: labels.fontSmaller,
                normal: labels.fontNormal,
                larger: labels.fontLarger,
                contrast: labels.contrast,
              }}
            />
            <LangSwitch locale={locale} label={labels.language} />
          </div>
        </div>
      </div>

      {/* แถวชื่อหน่วยงาน (แสดงบนจอใหญ่ lg ขึ้นไป) */}
      <header className="hidden border-b border-line bg-surface lg:block">
        <div className="container-site flex items-center gap-4 py-3">
          <Link href={`/${locale}`} className="flex items-center gap-3 no-underline" aria-label={`${labels.siteName} — ${labels.home}`}>
            <Logo url={logoUrl} alt={labels.logoAlt} size={56} />
            <span className="block">
              <span className="block font-heading text-lg font-bold leading-tight text-ink sm:text-xl">{labels.siteName}</span>
              <span className="mt-0.5 block text-[0.8125rem] font-medium leading-tight text-brand sm:text-sm">{labels.siteNameEn}</span>
            </span>
          </Link>
          <Link href={ctaHref} className="btn btn-accent ml-auto hidden lg:inline-flex">
            {labels.labsShort}
          </Link>
        </div>
      </header>

      {/* แถบเมนู Sticky */}
      <div className="on-dark sticky top-0 z-50 bg-dark shadow-md" ref={navRef}>
        <nav aria-label={labels.mainNav} className="container-site relative">
          {/* Desktop & iPad แนวนอน (lg+) */}
          <ul className="hidden items-stretch lg:flex">
            {nav.map((g, idx) => {
              const active = groupActive(g)
              const alignRight = idx >= nav.length - 3
              if (!g.children) {
                return (
                  <li key={g.id}>
                    <Link
                      href={g.href!}
                      className={topLink}
                      data-active={active}
                      aria-current={g.id === 'home' ? (isHome(g.href!) ? 'page' : undefined) : isIn(g.href!) ? 'page' : undefined}
                    >
                      {g.label}
                    </Link>
                  </li>
                )
              }
              const open = openId === g.id
              return (
                <li
                  key={g.id}
                  className="relative"
                  onMouseEnter={() => setOpenId(g.id)}
                  onMouseLeave={() => setOpenId((cur) => (cur === g.id ? null : cur))}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenId((cur) => (cur === g.id ? null : cur))
                  }}
                >
                  <button
                    type="button"
                    className={`${topLink} cursor-pointer`}
                    data-active={active}
                    aria-expanded={open}
                    aria-controls={`menu-${g.id}`}
                    onClick={() => setOpenId(open ? null : g.id)}
                  >
                    <span>{g.label}</span>
                    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
                      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                  <ul
                    id={`menu-${g.id}`}
                    hidden={!open}
                    className={`absolute top-full z-50 min-w-[18rem] rounded-b-xl border border-line bg-surface py-2 text-ink shadow-xl ${
                      alignRight ? 'right-0' : 'left-0'
                    }`}
                  >
                    {g.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          aria-current={isIn(c.href) ? 'page' : undefined}
                          className="block px-4 py-2.5 text-[0.95rem] text-ink no-underline transition-colors hover:bg-tint hover:text-brand aria-[current=page]:bg-tint aria-[current=page]:font-semibold aria-[current=page]:text-brand"
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>

          {/* Mobile & iPad แนวตั้ง (< lg) */}
          <div className="flex min-h-[60px] items-center justify-between gap-3 py-2 lg:hidden">
            <Link href={`/${locale}`} className="flex min-w-0 items-center gap-3 text-dark-fg no-underline" aria-label={`${labels.siteName} — ${labels.home}`}>
              <Logo url={logoUrl} alt="" size={40} />
              <span className="min-w-0">
                <span className="block font-heading text-base font-bold leading-tight">{labels.siteShort}</span>
                <span className="block truncate text-[0.8125rem] leading-tight text-dark-muted">{labels.siteName}</span>
              </span>
            </Link>
            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? labels.menuClose : labels.menuOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-white/50 px-3.5 font-heading font-medium text-dark-fg transition hover:bg-white/10"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                {mobileOpen ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
              <span aria-hidden="true">{labels.menu}</span>
            </button>
          </div>
        </nav>

        {/* เมนู Drawer บนมือถือ/iPad */}
        {mobileOpen && (
          <div id="mobile-menu" className="max-h-[calc(100dvh-3.75rem)] overflow-y-auto overscroll-contain border-t border-white/20 bg-dark lg:hidden">
            <ul className="container-site py-2">
              {nav.map((g) => (
                <li key={g.id} className="border-b border-white/10 last:border-0">
                  {g.children ? (
                    <details open={groupActive(g)} className="group">
                      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between font-heading font-medium text-dark-fg">
                        <span>{g.label}</span>
                        <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
                      </summary>
                      <ul className="pb-2 pl-3">
                        {g.children.map((c) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              aria-current={isIn(c.href) ? 'page' : undefined}
                              className="flex min-h-[44px] items-center rounded-lg px-2 text-dark-muted no-underline transition hover:bg-white/5 hover:text-dark-fg aria-[current=page]:bg-white/10 aria-[current=page]:font-semibold aria-[current=page]:text-accent"
                            >
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <Link
                      href={g.href!}
                      aria-current={g.id === 'home' ? (isHome(g.href!) ? 'page' : undefined) : isIn(g.href!) ? 'page' : undefined}
                      className="flex min-h-[48px] items-center font-heading font-medium text-dark-fg no-underline aria-[current=page]:text-accent"
                    >
                      {g.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="container-site pb-5 pt-2">
              <Link href={ctaHref} className="btn btn-accent min-h-[48px] w-full justify-center">
                {labels.labsShort}
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  )
}