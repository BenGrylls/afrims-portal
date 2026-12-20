import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { translateThToEn } from '../lib/autoTranslate'

export const ProjectBooks: CollectionConfig = {
  slug: 'project-books',
  defaultSort: 'orderNumber',
  labels: { singular: 'เอกสารชั้นหนังสือ', plural: 'เอกสารชั้นหนังสือ (Medical Report / ISO)' },
  admin: {
    description: 'เอกสารแบบชั้นหนังสือ 4 คอลัมน์สำหรับ Medical Scientific Report และ ISO Certification (เปิดอ่าน PDF เต็มจอ + ดึงปกอัตโนมัติ)',
    defaultColumns: ['title', 'category', 'yearOrBadge', 'orderNumber', 'published', 'updatedAt'],
    listSearchableFields: ['title', 'yearOrBadge'],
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
              collection: 'project-books' as any,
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
      createAuditAfterChange('ProjectBooks'),
      async ({ doc, req, context }) => {
        if (context?.skipAutoTranslate) return doc
        if (req.locale && req.locale !== 'th') return doc
        try {
          const allDoc: any = await req.payload.findByID({
            collection: 'project-books' as any,
            id: doc.id,
            locale: 'all',
            depth: 0,
            req,
          })
          const thTitle = typeof allDoc?.title?.th === 'string' ? allDoc.title.th.trim() : ''
          const enTitle = typeof allDoc?.title?.en === 'string' ? allDoc.title.en.trim() : ''
          if (!enTitle && thTitle) {
            const trTitle = await translateThToEn(thTitle)
            if (trTitle) {
              await req.payload.update({
                collection: 'project-books' as any,
                id: doc.id,
                locale: 'en',
                data: { title: trTitle } as any,
                req,
                context: { skipAutoTranslate: true },
              })
            }
          }
        } catch (err) {
          console.warn('[ProjectBooks autoTranslate] skipped:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('ProjectBooks')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'หมวดหมู่เอกสาร',
          type: 'select',
          required: true,
          defaultValue: 'medical-report',
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
          options: [
            { label: '📘 Medical Scientific Report (รายงานวิทยาศาสตร์การแพทย์)', value: 'medical-report' },
            { label: '🏅 ISO Certification (ใบรับรองมาตรฐาน ISO)', value: 'iso' },
          ],
        },
        {
          name: 'yearOrBadge',
          label: 'ปี พ.ศ. / รหัสมาตรฐาน',
          type: 'text',
          admin: {
            style: { flex: '0 0 220px' },
            description: 'เช่น 2568, ISO 15189:2022',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'ชื่อเอกสาร / ชื่อรายงาน',
          type: 'text',
          localized: true,
          required: true,
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'ระบบแปลเก็บลงโหมด English ให้อัตโนมัติ (แก้ไขเองได้)',
          },
        },
        {
          name: 'orderNumber',
          label: 'ลำดับ',
          type: 'number',
          admin: {
            style: { flex: '0 0 120px' },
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
      name: 'pdfDocument',
      label: 'ไฟล์เอกสาร PDF (จำเป็น — ระบบดึงหน้าแรกทำหน้าปกและเปิดอ่านเต็มจอให้อัตโนมัติ)',
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { equals: 'application/pdf' } },
    },
    {
      name: 'coverImage',
      label: 'ภาพหน้าปกกำหนดเอง (เว้นว่างได้ — หากไม่ใส่ระบบจะดึงหน้าแรกของ PDF มาแสดงให้)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image/' } },
    },
  ],
}