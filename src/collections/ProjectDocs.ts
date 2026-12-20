import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { translateThToEn } from '../lib/autoTranslate'

export const ProjectDocs: CollectionConfig = {
  slug: 'project-docs',
  defaultSort: 'orderNumber',
  labels: { singular: 'เอกสาร KM / WHO', plural: 'เอกสารดาวน์โหลดและ KM (AFRIMS KM / WHO)' },
  admin: {
    description: 'รายการไฟล์ดาวน์โหลดพร้อมระบบค้นหาสำหรับ AFRIMS KM และ WHO Collaborating Center',
    defaultColumns: ['title', 'category', 'subCategory', 'publishedDate', 'orderNumber', 'published'],
    listSearchableFields: ['title', 'subCategory', 'description'],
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
              collection: 'project-docs' as any,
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
      createAuditAfterChange('ProjectDocs'),
      async ({ doc, req, context }) => {
        if (context?.skipAutoTranslate) return doc
        if (req.locale && req.locale !== 'th') return doc
        try {
          const allDoc: any = await req.payload.findByID({
            collection: 'project-docs' as any,
            id: doc.id,
            locale: 'all',
            depth: 0,
            req,
          })
          const thTitle = typeof allDoc?.title?.th === 'string' ? allDoc.title.th.trim() : ''
          const enTitle = typeof allDoc?.title?.en === 'string' ? allDoc.title.en.trim() : ''
          const thDesc = typeof allDoc?.description?.th === 'string' ? allDoc.description.th.trim() : ''
          const enDesc = typeof allDoc?.description?.en === 'string' ? allDoc.description.en.trim() : ''

          const patch: Record<string, string> = {}
          if (!enTitle && thTitle) {
            const trTitle = await translateThToEn(thTitle)
            if (trTitle) patch.title = trTitle
          }
          if (!enDesc && thDesc) {
            const trDesc = await translateThToEn(thDesc)
            if (trDesc) patch.description = trDesc
          }

          if (Object.keys(patch).length > 0) {
            await req.payload.update({
              collection: 'project-docs' as any,
              id: doc.id,
              locale: 'en',
              data: patch as any,
              req,
              context: { skipAutoTranslate: true },
            })
          }
        } catch (err) {
          console.warn('[ProjectDocs autoTranslate] skipped:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('ProjectDocs')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'หมวดหมู่หลัก',
          type: 'select',
          required: true,
          defaultValue: 'km',
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
          options: [
            { label: '📂 AFRIMS KM (การจัดการความรู้)', value: 'km' },
            { label: '🌐 WHO Collaborating Center', value: 'who' },
          ],
        },
        {
          name: 'subCategory',
          label: 'หมวดย่อย / ปีงบประมาณ (ใช้กรองบนหน้าเว็บ)',
          type: 'text',
          localized: true,
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'เช่น คู่มือปฏิบัติงาน, บทความ KM, ปี 2569',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'ชื่อเอกสาร / หัวข้อไฟล์ดาวน์โหลด',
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
      name: 'description',
      label: 'คำอธิบายเพิ่มเติม (เว้นว่างได้)',
      type: 'textarea',
      localized: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'file',
          label: 'แนบไฟล์เอกสาร (PDF, Word, Excel, PowerPoint, ZIP)',
          type: 'upload',
          relationTo: 'media',
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
        },
        {
          name: 'externalUrl',
          label: 'หรือใส่ลิงก์ดาวน์โหลดภายนอก (URL)',
          type: 'text',
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'เช่น https://...',
          },
          validate: (val?: string | null) => {
            if (!val || !val.trim()) return true
            return /^https?:\/\//i.test(val.trim()) ? true : 'ต้องขึ้นต้นด้วย https:// หรือ http://'
          },
        },
      ],
    },
  ],
}