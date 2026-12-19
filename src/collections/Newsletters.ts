import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  labels: {
    singular: 'จดหมายข่าว',
    plural: 'สื่อประชาสัมพันธ์ / จดหมายข่าว',
  },
  admin: {
    description: 'รวมจดหมายข่าว สารประชาสัมพันธ์ และสื่อเผยแพร่ของสถาบัน (แสดงผลเป็น PDF ไร้โฆษณาที่หน้า /newsletter)',
    defaultColumns: ['title', 'fiscalYear', 'issueNumber', 'publishedDate', 'status'],
    listSearchableFields: ['title', 'issueNumber', 'summary'],
    useAsTitle: 'title',
    group: 'งานที่ทำบ่อย',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { status: { equals: 'published' } }),
    create: hasModulePermission('projects'),
    update: hasModulePermission('projects'),
    delete: hasModulePermission('projects'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('Newsletters')],
    afterDelete: [createAuditAfterDelete('Newsletters')],
  },
  fields: [
    {
      name: 'title',
      label: 'ชื่อฉบับ / หัวข้อจดหมายข่าว',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'fiscalYear',
          label: 'ปีงบประมาณ (พ.ศ.)',
          type: 'text',
          required: true,
          defaultValue: () => String(new Date().getFullYear() + 543),
          admin: { width: '33%', components: { Field: '/components/admin/FiscalYearSelect#FiscalYearSelect' } },
        },
        {
          name: 'issueNumber',
          label: 'ปีที่ / ฉบับที่ (ไม่บังคับ)',
          type: 'text',
          admin: { width: '33%', placeholder: 'เช่น ปีที่ 15 ฉบับที่ 2' },
        },
        {
          name: 'publishedDate',
          label: 'วันที่เผยแพร่',
          type: 'date',
          defaultValue: () => new Date().toISOString(),
          admin: { width: '34%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' }, components: { Field: '/components/admin/ThaiDateField#ThaiDateField' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          label: 'สถานะการเผยแพร่',
          type: 'select',
          required: true,
          defaultValue: 'published',
          options: [
            { label: 'เผยแพร่บนหน้าเว็บ', value: 'published' },
            { label: 'ฉบับร่าง (ซ่อนจากหน้าเว็บ)', value: 'draft' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'coverImage',
          label: 'ภาพหน้าปก (ไม่บังคับ)',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'summary',
      label: 'คำอธิบายย่อ (ไม่บังคับ)',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'externalUrl',
      label: 'ลิงก์เอกสารภายนอก / อีบุ๊ก (กรณีไม่แนบไฟล์ PDF)',
      type: 'text',
      admin: {
        placeholder: 'https://online.pubhtml5.com/...',
        description: 'ขึ้นต้นด้วย http:// หรือ https:// (สามารถใส่แทนไฟล์ PDF หรือใส่คู่กันได้)',
      },
      validate: (val: unknown) => {
        if (!val || typeof val !== 'string' || !val.trim()) return true
        return /^https?:\/\//i.test(val.trim()) || 'กรุณาใส่ลิงก์ที่ขึ้นต้นด้วย http:// หรือ https://'
      },
    },
    {
      name: 'pdfDocument',
      label: 'ไฟล์เอกสาร PDF จดหมายข่าว (ไม่บังคับ หากใส่ลิงก์ภายนอกแล้ว)',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}