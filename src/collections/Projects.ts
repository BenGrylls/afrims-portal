import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { translateThToEn } from '../lib/autoTranslate'

export const Projects: CollectionConfig = {
  slug: 'projects',
  defaultSort: 'orderNumber',
  labels: { singular: 'โครงการเด่น', plural: 'โครงการเด่น (Our Projects)' },
  admin: {
    description: 'การ์ดทางเข้าโครงการเด่นบนหน้าแรก (รองรับลิงก์ภายนอก, หน้าหมวดหมู่ในเว็บ, และหน้ารายละเอียด)',
    defaultColumns: ['title', 'linkType', 'orderNumber', 'published', 'updatedAt'],
    listSearchableFields: ['title', 'tag', 'summary'],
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
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (!data) return data
        if (operation === 'create' && (data.orderNumber === undefined || data.orderNumber === null || data.orderNumber === '')) {
          try {
            const latest = await req.payload.find({
              collection: 'projects' as any,
              sort: '-orderNumber',
              limit: 1,
              depth: 0,
            })
            const maxOrder = Number((latest.docs[0] as any)?.orderNumber ?? 0)
            data.orderNumber = Number.isFinite(maxOrder) ? maxOrder + 1 : 1
          } catch {
            data.orderNumber = 1
          }
        }
        return data
      },
    ],
    afterChange: [
      createAuditAfterChange('Projects'),
      async ({ doc, req, context }) => {
        if (context?.skipAutoTranslate) return doc
        if (req.locale && req.locale !== 'th') return doc
        try {
          const allDoc: any = await req.payload.findByID({
            collection: 'projects' as any,
            id: doc.id,
            locale: 'all',
            depth: 0,
            req,
          })
          const thTitle = typeof allDoc?.title?.th === 'string' ? allDoc.title.th.trim() : ''
          const enTitle = typeof allDoc?.title?.en === 'string' ? allDoc.title.en.trim() : ''
          const thSummary = typeof allDoc?.summary?.th === 'string' ? allDoc.summary.th.trim() : ''
          const enSummary = typeof allDoc?.summary?.en === 'string' ? allDoc.summary.en.trim() : ''

          const patch: Record<string, string> = {}
          if (!enTitle && thTitle) {
            const trTitle = await translateThToEn(thTitle)
            if (trTitle) patch.title = trTitle
          }
          if (!enSummary && thSummary) {
            const trSummary = await translateThToEn(thSummary)
            if (trSummary) patch.summary = trSummary
          }

          if (Object.keys(patch).length > 0) {
            await req.payload.update({
              collection: 'projects' as any,
              id: doc.id,
              locale: 'en',
              data: patch as any,
              req,
              context: { skipAutoTranslate: true },
            })
          }
        } catch (err) {
          console.warn('[Projects autoTranslate] skipped:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('Projects')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'ชื่อโครงการ / ชื่อการ์ด',
          type: 'text',
          localized: true,
          required: true,
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'ระบบแปลเก็บลงโหมด English ให้อัตโนมัติ (แก้ไขเองได้)',
          },
        },
        {
          name: 'icon',
          label: 'ไอคอนประจำการ์ด',
          type: 'select',
          defaultValue: 'flask',
          admin: { style: { flex: '0 0 220px' } },
          options: [
            { label: '🎓 การอบรม (SMART Training)', value: 'graduation' },
            { label: '🗺️ แผนที่ความเสี่ยง (Fever Risk)', value: 'map' },
            { label: '📘 รายงานวิทยาศาสตร์ (Scientific Report)', value: 'book' },
            { label: '🏅 มาตรฐานรับรอง (ISO)', value: 'award' },
            { label: '📂 คลังความรู้ (KM / เอกสาร)', value: 'folder' },
            { label: '🌐 ความร่วมมือสากล (WHO)', value: 'globe' },
            { label: '🏆 ผลงานและรางวัล (Achievements)', value: 'trophy' },
            { label: '🧪 วิจัยการแพทย์ทั่วไป', value: 'flask' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'linkType',
          label: 'ประเภทปลายทางเมื่อคลิกการ์ด',
          type: 'select',
          defaultValue: 'internal',
          required: true,
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
          options: [
            { label: '1. หน้าหมวดหมู่ในเว็บ (เช่น ชั้นหนังสือ / KM / ผลงานและรางวัล)', value: 'internal' },
            { label: '2. ลิงก์ไปยังระบบภายนอก (เช่น GISTDA / เว็บโครงการ)', value: 'external' },
            { label: '3. หน้าอ่านรายละเอียดโครงการเอง (กรอกเนื้อหาด้านล่าง)', value: 'detail' },
          ],
        },
        {
          name: 'orderNumber',
          label: 'ลำดับ',
          type: 'number',
          admin: {
            style: { flex: '0 0 130px' },
            description: 'เว้นว่าง=ต่อท้าย',
          },
        },
        {
          name: 'published',
          label: 'เผยแพร่',
          type: 'checkbox',
          defaultValue: true,
          admin: { style: { flex: '0 0 110px', alignSelf: 'center' } },
        },
      ],
    },
    {
      name: 'internalPath',
      label: 'เส้นทางหน้าปลายทางในเว็บ',
      type: 'text',
      admin: {
        condition: (data) => data?.linkType === 'internal',
        description:
          'ตัวอย่าง: /projects/books/medical-report, /projects/books/iso, /projects/docs/km, /projects/docs/who, /projects/achievements, /reports',
      },
    },
    {
      name: 'externalUrl',
      label: 'ลิงก์เว็บไซต์ภายนอก (URL)',
      type: 'text',
      admin: {
        condition: (data) => data?.linkType === 'external',
        description: 'เช่น https://gistdaportal.gistda.or.th/afrims/smart/',
      },
      validate: (val?: string | null) => {
        if (!val || !val.trim()) return true
        return /^https?:\/\//i.test(val.trim()) ? true : 'ต้องขึ้นต้นด้วย https:// หรือ http://'
      },
    },
    {
      name: 'tag',
      label: 'ป้ายกำกับสั้น ๆ (เว้นว่างได้)',
      type: 'text',
      localized: true,
    },
    {
      name: 'summary',
      label: 'คำอธิบายย่อ (แสดงใต้ชื่อโครงการบนการ์ด)',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'coverImage',
      label: 'ภาพปกโครงการ (สำหรับหน้าอ่านรายละเอียด)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: { condition: (data) => data?.linkType === 'detail' },
    },
    {
      name: 'content',
      label: 'รายละเอียดโครงการ (Rich Text)',
      type: 'richText',
      localized: true,
      admin: { condition: (data) => data?.linkType === 'detail' },
    },
    {
      name: 'pdfDocument',
      label: 'เอกสารแนะนำโครงการ (PDF — ถ้ามี)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      admin: { condition: (data) => data?.linkType === 'detail' },
    },
  ],
}