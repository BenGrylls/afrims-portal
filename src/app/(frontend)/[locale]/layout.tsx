import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { AccessibilityBar } from '@/components/AccessibilityBar'
import { MainNavbar } from '@/components/MainNavbar'
import './globals.css'

export default async function FrontendLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = rawLocale === 'en' ? 'en' : 'th'
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'site-settings', locale })

  return (
    <html lang={locale} className="font-md">
      <body className="min-h-screen bg-[var(--bg)] font-sans text-[var(--ink)] antialiased">
        <AccessibilityBar locale={locale} />

        {/* แถบประกาศด้านบน แก้ไขได้จากหน้า Admin */}
        {settings?.announcementBanner?.enabled && settings?.announcementBanner?.message && (
          <div className="border-b border-amber-300 bg-afrims-goldSoft px-4 py-2 text-xs text-amber-950">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
              <div>
                <span className="mr-2 rounded-full bg-afrims px-2 py-0.5 text-[10px] font-bold text-afrims-goldBright">
                  ประกาศ
                </span>
                <span>{settings.announcementBanner.message}</span>
              </div>
              {settings.announcementBanner.externalUrl && (
                <a
                  href={settings.announcementBanner.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                >
                  อ่านเพิ่มเติม ↗
                </a>
              )}
            </div>
          </div>
        )}

        <MainNavbar locale={locale} />
        <main>{children}</main>

        <footer className="mt-16 border-t-[3px] border-afrims-gold bg-afrims-dark py-10 text-xs text-emerald-100/80">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-2">
            <div>
              <div className="text-base font-bold text-white">สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร (AFRIMS)</div>
              <p className="mt-2">{settings?.contactInfo?.address}</p>
              <p className="mt-1">
                โทร: {settings?.contactInfo?.phone} | อีเมล: {settings?.contactInfo?.email}
              </p>
            </div>
            <div className="md:text-right">
              <p>© {new Date().getFullYear()} AFRIMS - Armed Forces Research Institute of Medical Sciences.</p>
              <p className="mt-1 text-emerald-300/70">Zero Trust Admin • WCAG 2.1 AA • PDPA Compliant</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  )
}
