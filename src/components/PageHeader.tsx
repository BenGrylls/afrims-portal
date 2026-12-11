import React from 'react'
import Link from 'next/link'
import { t, type Locale } from '@/lib/i18n'
import { PlateMotif } from './PlateMotif'

export interface Crumb { label: string; href?: string }

export function PageHeader({
  locale,
  title,
  crumbs = [],
  lead,
  meta,
}: {
  locale: Locale
  title: string
  crumbs?: Crumb[]
  lead?: string | null
  meta?: React.ReactNode
}) {
  const all: Crumb[] = [{ label: t(locale, 'home'), href: `/${locale}` }, ...crumbs]
  return (
    <div className="relative overflow-hidden border-b border-line bg-tint">
      <PlateMotif tone="light" className="absolute -right-10 -top-6 hidden w-[26rem] opacity-80 md:block" />
      <div className="container-site relative py-7 sm:py-10">
        <nav aria-label={t(locale, 'breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem] text-muted">
            {all.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? (
                  <Link href={c.href} className="text-brand underline-offset-2 hover:underline">{c.label}</Link>
                ) : (
                  <span aria-current="page" className="font-medium text-ink">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-3 max-w-3xl text-[1.75rem] font-bold sm:text-4xl">{title}</h1>
        {lead && <p className="mt-3 max-w-2xl text-[1.0625rem] text-muted sm:text-lg">{lead}</p>}
        {meta && <div className="mt-3 text-[0.95rem] text-muted">{meta}</div>}
      </div>
    </div>
  )
}

export function PageBody({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`container-site py-8 sm:py-10 ${narrow ? 'max-w-4xl' : ''}`}>{children}</div>
}
