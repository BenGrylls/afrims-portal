import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { translateThToEn } from '../lib/autoTranslate'

export const Achievements: CollectionConfig = {
  slug: 'achievements',
  defaultSort: 'orderNumber',
  labels: { singular: 'ผลงานและรางวัล', plural: 'ผลงานและรางวัล (วิจัย / นวัตกรรม / รางวัล)' },
  admin: {
    description: 'ศูนย์รวมผลงานวิจัย นวัตกรรม รางวัลเกียรติยศ และบทความล่าสุด (รองรับอัลบั้มภาพและไฟล์ PDF)',
    defaultColumns: ['title', 'category', 'yearOrBadge', 'publishedDate', 'orderNumber', 'published'],
    listSearchableFields: ['title', 'yearOrBadge', 'summary'],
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
              collection: 'achievements' as any,
              where: data.category ? { category: { equals: data.category } } : undefined,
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
      createAuditAfterChange('Achievements'),
      async ({ doc, req, context }) => {
        if (context?.skipAutoTranslate) return doc
        if (req.locale && req.locale !== 'th') return doc
        try {
          const allDoc: any = await req.payload.findByID({
            collection: 'achievements' as any,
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
              collection: 'achievements' as any,
              id: doc.id,
              locale: 'en',
              data: patch as any,
              req,
              context: { skipAutoTranslate: true },
            })
          }
        } catch (err) {
          console.warn('[Achievements autoTranslate] skipped:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('Achievements')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'หมวดหมู่ผลงาน',
          type: 'select',
          required: true,
          defaultValue: 'research',
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
          options: [
            { label: '🔬 ผลงานวิจัย (Research)', value: 'research' },
            { label: '💡 นวัตกรรม (Innovation)', value: 'innovation' },
            { label: '🏆 รางวัลเกียรติยศ (Awards)', value: 'award' },
            { label: '📰 บทความและผลงานวิจัยล่าสุด (Latest Articles)', value: 'article' },
          ],
        },
        {
          name: 'yearOrBadge',
          label: 'ปี พ.ศ. / ป้ายกำกับ',
          type: 'text',
          admin: {
            style: { flex: '0 0 200px' },
            description: 'เช่น 2569, รางวัลดีเด่น',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'ชื่อผลงาน / ชื่อรางวัล / หัวข้อบทความ',
          type: 'text',
          localized: true,
          required: true,
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'ระบบแปลเก็บลงโหมด English ให้อัตโนมัติ (แก้ไขเองได้)',
          },
        },
        {
          name: 'publishedDate',
          label: 'วันที่เผยแพร่',
          type: 'date',
          admin: {
            style: { flex: '0 0 180px' },
            components: { Field: '/components/admin/ThaiDateField#ThaiDateField' },
          },
        },
        {
          name: 'orderNumber',
          label: 'ลำดับ',
          type: 'number',
          admin: {
            style: { flex: '0 0 110px' },
            description: 'เว้นว่าง=ต่อท้าย',
          },
        },
        {
          name: 'published',
          label: 'เผยแพร่',
          type: 'checkbox',
          defaultValue: true,
          admin: { style: { flex: '0 0 100px', alignSelf: 'center' } },
        },
      ],
    },
    {
      name: 'coverImage',
      label: 'ภาพปกผลงาน (แนะนำแนวนอน 16:9 หรือ 4:3)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image/' } },
    },
    {
      name: 'summary',
      label: 'คำอธิบายย่อ (แสดงบนการ์ด)',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'content',
      label: 'รายละเอียดผลงาน (Rich Text)',
      type: 'richText',
      localized: true,
    },
    {
      name: 'album',
      label: 'อัลบั้มภาพประกอบ (เลือกได้หลายรูป ลากสลับลำดับได้)',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
    },
    {
      name: 'pdfDocument',
      label: 'แนบไฟล์เอกสาร PDF (เปิดอ่านออนไลน์เต็มจอ + ดาวน์โหลดได้)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
    },
  ],
}