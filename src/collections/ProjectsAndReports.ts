import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { optimizePdfAndCover } from '../lib/pdfAutoOptimize'

export const ProjectsAndReports: CollectionConfig = {
  slug: 'projects-and-reports',
  labels: { singular: 'รายงานประจำปี', plural: 'รายงานประจำปี' },
  admin: {
    description: 'รายงานประจำปีของสถาบัน (อัปโหลดไฟล์ PDF ต้นฉบับเพียงไฟล์เดียว ระบบจะสร้างภาพปกและไฟล์สำหรับเปิดอ่านไวให้อัตโนมัติ)',
    defaultColumns: ['title', 'tag', 'publishedDate', 'updatedAt'],
    listSearchableFields: ['title', 'tag'],
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('projects'),
    update: hasModulePermission('projects'),
    delete: hasModulePermission('projects'),
  },
  hooks: {
    afterChange: [
      createAuditAfterChange('ProjectsAndReports'),
      async ({ doc, req, context }) => {
        if (context?.skipAutoPdf) return doc
        const pdfRef = (doc as any)?.pdfDocument
        const mediaId = typeof pdfRef === 'object' && pdfRef ? pdfRef.id : pdfRef
        if (!mediaId) return doc
        try {
          const mediaDoc: any =
            typeof pdfRef === 'object' && pdfRef?.filename
              ? pdfRef
              : await req.payload.findByID({ collection: 'media', id: mediaId })
          if (!mediaDoc?.filename || mediaDoc.mimeType !== 'application/pdf') return doc
          const { coverUrl, webPdfUrl } = await optimizePdfAndCover(mediaDoc.id, mediaDoc.filename)
          if (
            (coverUrl && coverUrl !== (doc as any).autoCoverUrl) ||
            (webPdfUrl && webPdfUrl !== (doc as any).autoWebPdfUrl)
          ) {
            await req.payload.update({
              collection: 'projects-and-reports',
              id: doc.id,
              data: {
                ...(coverUrl ? { autoCoverUrl: coverUrl } : {}),
                ...(webPdfUrl ? { autoWebPdfUrl: webPdfUrl } : {}),
              } as any,
              context: { skipAutoPdf: true },
            })
          }
        } catch (err) {
          console.warn('[autoOptimizeReportPdf] error:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('ProjectsAndReports')],
  },
  fields: [
    {
      name: 'itemTypePrefill',
      type: 'ui',
      admin: { components: { Field: '/components/admin/PrefillItemType#PrefillItemType' } },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'itemType',
          label: 'ประเภทข้อมูล',
          type: 'select',
          required: true,
          defaultValue: 'annual_report',
          admin: { hidden: true },
          options: [
            { label: 'โครงการเด่น', value: 'project' },
            { label: 'รายงานประจำปี', value: 'annual_report' },
          ],
        },
        {
          name: 'tag',
          label: 'ปี พ.ศ. (เช่น 2568)',
          type: 'text',
          required: true,
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
        },
        {
          name: 'publishedDate',
          label: 'วันที่เผยแพร่',
          type: 'date',
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            components: { Field: '/components/admin/ThaiDateField#ThaiDateField' },
          },
        },
      ],
    },
    {
      name: 'title',
      label: 'ชื่อรายงานประจำปี',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'pdfDocument',
      label: 'แนบไฟล์ PDF รายงานประจำปี (ไฟล์ต้นฉบับ)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      admin: {
        description: 'อัปโหลดเพียงไฟล์เดียว ระบบจะสร้างภาพปก (.webp) และไฟล์บีบอัดสำหรับเปิดอ่านไวให้อัตโนมัติ โดยยังคงไฟล์ต้นฉบับไว้สำหรับดาวน์โหลด',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: { hidden: true },
    },
    {
      name: 'webPdfDocument',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      admin: { hidden: true },
    },
    {
      name: 'eventDate',
      type: 'date',
      admin: {
        condition: (data) => data?.itemType === 'news',
        components: { Field: '/components/admin/ThaiDateField#ThaiDateField' },
      },
    },
    {
      name: 'eventEndDate',
      type: 'date',
      admin: {
        condition: (data) => data?.itemType === 'news',
        components: { Field: '/components/admin/ThaiDateField#ThaiDateField' },
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      admin: { condition: (data) => data?.itemType !== 'annual_report' },
    },
    {
      name: 'content',
      type: 'richText',
      localized: true,
      admin: { condition: (data) => data?.itemType !== 'annual_report' },
    },
    {
      name: 'externalUrl',
      type: 'text',
      admin: { condition: (data) => data?.itemType !== 'annual_report' },
    },
    {
      ...mediaEmbedGroup,
      admin: {
        ...('admin' in mediaEmbedGroup ? mediaEmbedGroup.admin : {}),
        condition: (data: any) => data?.itemType !== 'annual_report',
      },
    } as any,
    {
      name: 'album',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: { condition: (data) => data?.itemType === 'news' },
    },
    { name: 'autoCoverUrl', type: 'text', admin: { readOnly: true, hidden: true } },
    { name: 'autoWebPdfUrl', type: 'text', admin: { readOnly: true, hidden: true } },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}