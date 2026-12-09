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
  const settings: any = await payload.findGlobal({ slug: 'site-settings', locale })

  return (
    <html lang={locale} className="font-md">
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] font-sans text-[var(--ink)] antialiased">
        <AccessibilityBar locale={locale} />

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
                <a href={settings.announcementBanner.externalUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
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
              <p className="mt-2">{settings?.contactInfo?.address || '315/6 ถนนราชวิถี แขวงทุ่งพญาไท เขตราชเทวี กรุงเทพมหานคร 10400'}</p>
              <p className="mt-1">
                โทร: {settings?.contactInfo?.phone || '(66-2) 354-5309'} | อีเมล: {settings?.contactInfo?.email || 'saraban_mod0446.23@rta.mi.th'}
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