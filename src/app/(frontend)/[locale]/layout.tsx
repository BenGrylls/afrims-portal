import React from 'react'
import type { Metadata } from 'next'
import '@fontsource/prompt/thai-500.css'
import '@fontsource/prompt/latin-500.css'
import '@fontsource/prompt/thai-700.css'
import '@fontsource/prompt/latin-700.css'
import '@fontsource/sarabun/thai-400.css'
import '@fontsource/sarabun/latin-400.css'
import '@fontsource/sarabun/thai-600.css'
import '@fontsource/sarabun/latin-600.css'
import './globals.css'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { SplashModal } from '@/components/SplashModal'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { getSettings, isMourning, mediaOf } from '@/lib/data'
import { t, toLocale } from '@/lib/i18n'
import { buildNav } from '@/lib/site'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const name = t(locale, 'siteName')
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: `${name} (AFRIMS)`, template: `%s | ${name}` },
    description: t(locale, 'heroSub'),
    icons: { icon: '/icon.svg' },
    alternates: { languages: { th: '/th', en: '/en' } },
  }
}

// ตั้งค่าขนาดตัวอักษร/สีตัดกันสูงที่ผู้ใช้เลือกไว้ก่อนวาดหน้าแรก เพื่อไม่ให้หน้ากะพริบ
const PREFS_SCRIPT = `try{var p=JSON.parse(localStorage.getItem('afrims-prefs')||'{}'),e=document.documentElement;if(p.fs==='sm')e.classList.add('fs-sm');if(p.fs==='lg')e.classList.add('fs-lg');if(p.hc)e.classList.add('hc')}catch(_){}`

export default async function FrontendLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const locale = toLocale((await params).locale)
  const [settings, divDocs] = await Promise.all([
    getSettings(locale),
    getPayload({ config }).then((pl) => pl.find({ collection: 'divisions', sort: 'orderNumber', limit: 50, locale, depth: 0 })).then((r) => r.docs).catch(() => [] as any[]),
  ])
  const divisions = (divDocs as any[])
    .filter((d) => d?.slug && d?.title)
    .map((d) => ({ slug: String(d.slug), title: String(d.title) }))
  const labels: Record<string, string> = {}
  for (const k of ['siteName', 'siteNameEn', 'siteShort', 'govSite', 'fontSize', 'fontSmaller', 'fontNormal', 'fontLarger', 'contrast', 'language', 'menu', 'menuOpen', 'menuClose', 'mainNav', 'home', 'labsShort', 'logoAlt']) {
    labels[k] = t(locale, k)
  }

  return (
    <html lang={locale} className={isMourning(settings) ? 'mourning' : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">{t(locale, 'skip')}</a>
        <SiteHeader
          locale={locale}
          nav={buildNav(locale, divisions)}
          logoUrl={mediaOf(settings?.logo)?.url}
          ctaHref={`/${locale}/labs/infectious`}
          labels={labels}
        />
        <SplashModal splash={settings?.splashModal} locale={locale} />
        <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
          {children}
        </main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  )
}
