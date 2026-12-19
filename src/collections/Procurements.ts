import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Procurements: CollectionConfig = {
  slug: 'procurements',
  labels: { singular: 'ประกาศ', plural: 'ประกาศจัดซื้อจัดจ้าง' },
  admin: {
    description: 'แสดงที่หน้า “ประกาศจัดซื้อจัดจ้าง” เฉพาะรายการที่ตั้งสถานะเป็น “เผยแพร่”',
    defaultColumns: ['title', 'category', 'fiscalYear', 'status', 'publishedDate'],
    listSearchableFields: ['title', 'fiscalYear'],
    useAsTitle: 'title',
    group: 'จัดซื้อจัดจ้างและเอกสารเผยแพร่',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { status: { equals: 'published' } }),
    create: hasModulePermission('procurement'),
    update: hasModulePermission('procurement'),
    delete: hasModulePermission('procurement'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('Procurements')],
    afterDelete: [createAuditAfterDelete('Procurements')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'หมวดหมู่ประกาศ',
          type: 'select',
          required: true,
          admin: { width: '50%' },
          options: [
            { label: '1. แผนจัดซื้อจัดจ้าง', value: 'plan' },
            { label: '2. ร่างขอบเขตงาน (TOR)', value: 'tor' },
            { label: '3. ประกาศเชิญชวน', value: 'invitation' },
            { label: '4. ประกาศราคากลาง', value: 'median_price' },
            { label: '5. ประกาศผู้ชนะการเสนอราคา', value: 'winner' },
            { label: '6. ข้อมูลสาระสำคัญในสัญญา', value: 'contract' },
          ],
        },
        {
          name: 'fiscalYear',
          label: 'ปีงบประมาณ (พ.ศ.)',
          type: 'text',
          required: true,
          defaultValue: '2570',
          admin: { width: '25%', components: { Field: '/components/admin/FiscalYearSelect#FiscalYearSelect' } },
        },
        {
          name: 'status',
          label: 'สถานะการเผยแพร่',
          type: 'select',
          defaultValue: 'published',
          admin: { width: '25%' },
          options: [
            { label: 'ฉบับร่าง (Draft)', value: 'draft' },
            { label: 'รออนุมัติ (Pending Review)', value: 'pending_review' },
            { label: 'เผยแพร่ขึ้นเว็บไซต์ (Published)', value: 'published' },
          ],
        },
      ],
    },
    { name: 'title', label: 'ชื่อประกาศ / เอกสาร', type: 'text', localized: true, required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'publishedDate',
          label: 'วันที่ประกาศ',
          type: 'date',
          required: true,
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
            components: { Field: '/components/admin/ThaiDateField#ThaiDateField' },
          },
        },
        {
          name: 'externalUrl',
          label: 'ลิงก์เอกสารภายนอก (กรณีไม่แนบไฟล์ PDF)',
          type: 'text',
          admin: { width: '50%', description: 'ขึ้นต้นด้วย http:// หรือ https://' },
          validate: (v: unknown) =>
            !v || (typeof v === 'string' && /^https?:\/\//i.test(v)) || 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://',
        },
      ],
    },
    {
      name: 'pdfFile',
      label: 'ไฟล์เอกสารแนบ (PDF)',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'procurementMethod', type: 'text', localized: true, admin: { hidden: true } },
    { name: 'budgetAmount', type: 'text', admin: { hidden: true } },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}