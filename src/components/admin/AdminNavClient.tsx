'use client'

import React from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Link, Logout, useNav, usePreferences } from '@payloadcms/ui'
import { ICON_PATHS, type AdminGroup } from '@/lib/adminMap'

const baseOf = (href: string) => href.split('?')[0]

export function AdminNavClient({ groups, userName, roleLabel }: { groups: AdminGroup[]; userName: string; roleLabel: string }) {
  const { navOpen, navRef, shouldAnimate, hydrated, setNavOpen } = useNav()
  const { getPreference } = usePreferences()
  const pathname = usePathname() || ''
  const search = decodeURIComponent(useSearchParams()?.toString() || '')

  // เปิดเมนูอัตโนมัติบนหน้าจอ > 1024px เว้นแต่ผู้ใช้เคยกดปิดเอง
  React.useEffect(() => {
    if (!hydrated || typeof window === 'undefined' || window.innerWidth <= 1024) return
    let cancelled = false
    void (async () => {
      try {
        const pref: any = await getPreference('nav')
        if (!cancelled && pref?.open !== false) setNavOpen(true)
      } catch {
        if (!cancelled) setNavOpen(true)
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated])

  // ล็อกการเลื่อนพื้นหลังเมื่อเปิดเมนู Drawer บน iPad/มือถือ (≤ 1024px) และรองรับกด Esc เพื่อปิด
  React.useEffect(() => {
    if (typeof window === 'undefined') return
    const isMobileDrawer = window.matchMedia('(max-width: 1024px)').matches
    if (navOpen && isMobileDrawer) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setNavOpen(false)
      }
      window.addEventListener('keydown', onKey)
      return () => {
        document.body.style.overflow = prev
        window.removeEventListener('keydown', onKey)
      }
    }
  }, [navOpen, setNavOpen])

  const allItems = groups.flatMap((g) => g.items)

  const isActive = (item: AdminGroup['items'][number]) => {
    const base = baseOf(item.href)
    if (!(pathname === base || pathname.startsWith(`${base}/`))) return false
    const siblings = allItems.filter((i) => baseOf(i.href) === base && i.matchQuery)
    const anyMatched = siblings.some((s) => search.includes(s.matchQuery!))

    // ถ้าเมนูนี้ไม่มี matchQuery → จะไฮไลต์เฉพาะตอนที่ไม่มีเมนูพี่น้องตัวอื่นตรงกับ query อยู่
    if (!item.matchQuery) return !anyMatched

    if (search.includes(item.matchQuery)) return true
    // อยู่ในหน้าแก้ไขรายการ (ไม่มี query) → ให้เมนูหลักของ collection นี้ถูกเลือก
    return !anyMatched && !!item.defaultForBase
  }

  const closeOnMobile = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1024px)').matches) setNavOpen(false)
  }

  const cls = ['nav', 'afrims-nav', navOpen && 'nav--nav-open', shouldAnimate && 'nav--nav-animate', hydrated && 'nav--nav-hydrated'].filter(Boolean).join(' ')

  return (
    <aside className={cls} inert={!navOpen ? true : undefined}>
      <div className="nav__scroll" ref={navRef}>
        <nav className="nav__wrap afrims-nav__wrap" aria-label="เมนูหลังบ้าน">
          <div className="afrims-nav__top">
            <Link href="/admin" className="afrims-nav__home" onClick={closeOnMobile} aria-current={pathname === '/admin' ? 'page' : undefined}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICON_PATHS.home} /></svg>
              หน้าแรกหลังบ้าน
            </Link>
            <button type="button" className="afrims-nav__close" onClick={() => setNavOpen(false)} aria-label="ปิดเมนู">✕</button>
          </div>

          {groups.map((g) => {
            // เปิดกลุ่ม “งานที่ทำบ่อย” และกลุ่มที่กำลังใช้งานอยู่ — กลุ่มอื่นพับไว้เพื่อลดความรก
            const open = g.id === 'daily' || groups.length <= 2 || g.items.some(isActive)
            return (
              <details key={g.id} className="afrims-nav__group" open={open}>
                <summary className="afrims-nav__label">{g.label}</summary>
                <ul className="afrims-nav__list">
                  {g.items.map((item) => (
                    <li key={item.id}>
                      <Link href={item.href} className="afrims-nav__link" aria-current={isActive(item) ? 'page' : undefined} onClick={closeOnMobile}>
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICON_PATHS[item.icon]} /></svg>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )
          })}

          {groups.length === 0 && <p className="afrims-nav__empty">บัญชีนี้ยังไม่ได้รับสิทธิ์แก้ไขเมนูใด กรุณาติดต่อผู้ดูแลระบบ</p>}

          <div className="afrims-nav__foot">
            <a className="afrims-nav__view" href="/th" target="_blank" rel="noopener noreferrer">
              เปิดดูเว็บไซต์ <span className="sr-only">(เปิดในแท็บใหม่)</span>
            </a>
            <div className="afrims-nav__user">
              <Link href="/admin/account" className="afrims-nav__account" onClick={closeOnMobile}>
                <span className="afrims-nav__name">{userName}</span>
                {roleLabel && <span className="afrims-nav__role">{roleLabel}</span>}
              </Link>
              <Logout />
            </div>
          </div>
        </nav>
      </div>
    </aside>
  )
}