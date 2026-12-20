import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPayloadClient, mediaOf } from '@/lib/data'
import { formatBytes, formatDate, toLocale } from '@/lib/i18n'
import { PageHeader, PageBody } from '@/components/PageHeader'
import { ProjectDocsBrowser, type ProjectDocItem } from '@/components/portal/ProjectDocsBrowser'

export const dynamic = 'force-dynamic'

const DOC_CATS: Record<string, { th: string; en: string; descTh: string; descEn: string }> = {
  km: {
    th: 'AFRIMS KM',
    en: 'AFRIMS KM',
    descTh: 'คลังการจัดการความรู้ คู่มือปฏิบัติงาน และเอกสารดาวน์โหลดของสถาบัน',
    descEn: 'Knowledge Management resources, manuals, and downloadable documents',
  },
  who: {
    th: 'WHO Collaborating Center',
    en: 'WHO Collaborating Center',
    descTh: 'เอกสารความร่วมมือ แนวทางปฏิบัติ และรายงานภายใต้ศูนย์ความร่วมมือองค์การอนามัยโลก',
    descEn: 'Publications, guidelines, and reports from the WHO Collaborating Center',
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}): Promise<Metadata> {
  const { locale: loc, category } = await params
  const locale = toLocale(loc)
  const meta = DOC_CATS[category]
  return { title: meta ? meta[locale] : 'Documents' }
}

export default async function ProjectDocsPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}) {
  const { locale: loc, category } = await params
  const locale = toLocale(loc)
  const meta = DOC_CATS[category]
  if (!meta) notFound()

  const payload = await getPayloadClient()
  let rawDocs: any[] = []
  try {
    const res = await payload.find({
      collection: 'project-docs' as any,
      where: {
        and: [
          { category: { equals: category } },
          { published: { equals: true } },
        ],
      },
      sort: 'orderNumber',
      limit: 200,
      locale,
      fallbackLocale: locale === 'th' ? 'en' : 'th',
      depth: 1,
    })
    rawDocs = res.docs as any[]
  } catch {
    rawDocs = []
  }

  const items: ProjectDocItem[] = rawDocs.map((d: any) => {
    const f = mediaOf(d.file)
    const ext = f?.filename?.includes('.')
      ? f.filename.split('.').pop()?.toUpperCase()
      : d.externalUrl
        ? 'LINK'
        : undefined
    const isPdf = Boolean(f?.mimeType === 'application/pdf' || ext === 'PDF')
    return {
      id: String(d.id),
      title: String(d.title || ''),
      subCategory: d.subCategory ? String(d.subCategory) : undefined,
      description: d.description ? String(d.description) : undefined,
      dateLabel: d.publishedDate ? formatDate(d.publishedDate, locale, 'short') : undefined,
      fileUrl: f?.url || undefined,
      fileExt: ext,
      fileSize: formatBytes(f?.filesize) || undefined,
      isPdf,
      externalUrl: /^https?:\/\//i.test(d.externalUrl || '') ? d.externalUrl.trim() : undefined,
    }
  })

  const projectsLabel = locale === 'th' ? 'โครงการเด่น' : 'Our Projects'

  return (
    <>
      <PageHeader
        locale={locale}
        title={meta[locale]}
        lead={locale === 'th' ? meta.descTh : meta.descEn}
        crumbs={[
          { label: projectsLabel, href: `/${locale}/projects` },
          { label: meta[locale] },
        ]}
      />
      <PageBody>
        {/* แถบสลับหมวด KM / WHO */}
        <nav aria-label={projectsLabel} className="mb-6 flex flex-wrap gap-2">
          {Object.entries(DOC_CATS).map(([slug, info]) => {
            const active = slug === category
            return (
              <Link
                key={slug}
                href={`/${locale}/projects/docs/${slug}`}
                className={`inline-flex min-h-[44px] items-center rounded-xl border px-4 py-2 text-sm font-semibold no-underline transition ${
                  active
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
                }`}
              >
                {info[locale]}
              </Link>
            )
          })}
        </nav>

        <ProjectDocsBrowser items={items} locale={locale} />
      </PageBody>
    </>
  )
}