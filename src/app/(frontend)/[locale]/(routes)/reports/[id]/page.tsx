import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayloadClient } from '@/lib/data'
import { toLocale } from '@/lib/i18n'
import { ItemDetail } from '@/components/ItemDetail'

export const dynamic = 'force-dynamic'

async function load(id: string, locale: 'th' | 'en') {
  try {
    const payload = await getPayloadClient()
    const doc: any = await payload.findByID({ collection: 'projects-and-reports', id, locale, depth: 1 })
    return doc && doc.itemType !== 'news' ? doc : null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: l, id } = await params
  const doc = await load(id, toLocale(l))
  return doc ? { title: doc.title, description: doc.summary } : {}
}

export default async function ReportDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: l, id } = await params
  const locale = toLocale(l)
  const doc = await load(id, locale)
  if (!doc) notFound()
  return <ItemDetail item={doc} locale={locale} kind="reports" />
}
