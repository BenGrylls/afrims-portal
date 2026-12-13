import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Procurements: CollectionConfig = {
  slug: 'procurements',
  labels: { singular: 'ประกาศ', plural: 'ประกาศจัดซื้อจัดจ้าง' },
  admin: {
    description: 'แสดงที่หน้า “ประกาศจัดซื้อจัดจ้าง” เฉพาะรายการที่ตั้งสถานะเป็น “เผยแพร่”',
    defaultColumns: ['title', 'category', 'fiscalYear', 'status', 'publishedDate'],
    listSearchableFields: ['title'],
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
    { name: 'title', label: 'ชื่อประกาศ / เอกสาร', type: 'text', localized: true, required: true },
    {
      name: 'category',
      label: 'หมวดหมู่ประกาศ',
      type: 'select',
      required: true,
      options: [
        { label: '1. แผนจัดซื้อจัดจ้าง', value: 'plan' },
        { label: '2. ร่างขอบเขตงาน (TOR)', value: 'tor' },
        { label: '3. ประกาศเชิญชวน', value: 'invitation' },
        { label: '4. ประกาศราคากลาง', value: 'median_price' },
        { label: '5. ประกาศผู้ชนะการเสนอราคา', value: 'winner' },
        { label: '6. ข้อมูลสาระสำคัญในสัญญา', value: 'contract' },
        { label: '7. สื่อประชาสัมพันธ์ / จดหมายข่าว', value: 'newsletter' },
      ],
    },
    { name: 'fiscalYear', label: 'ปีงบประมาณ (พ.ศ.)', type: 'text', required: true, defaultValue: '2569' },
    { name: 'procurementMethod', label: 'วิธีจัดซื้อจัดจ้าง / ประเภทเอกสาร (เช่น e-bidding, เฉพาะเจาะจง)', type: 'text', localized: true },
    { name: 'budgetAmount', label: 'วงเงินงบประมาณ (บาท)', type: 'text' },
    { name: 'publishedDate', label: 'วันที่ประกาศ', type: 'date', required: true },
    {
      name: 'status',
      label: 'สถานะการเผยแพร่',
      type: 'select',
      defaultValue: 'published',
      options: [
        { label: 'ฉบับร่าง (Draft)', value: 'draft' },
        { label: 'รออนุมัติ (Pending Review)', value: 'pending_review' },
        { label: 'เผยแพร่ขึ้นเว็บไซต์ (Published)', value: 'published' },
      ],
    },
    { name: 'pdfFile', label: 'ไฟล์เอกสารแนบ (PDF)', type: 'upload', relationTo: 'media' },
    { name: 'externalUrl', label: 'ลิงก์เอกสารภายนอก (กรณีไม่แนบไฟล์ PDF)', type: 'text' },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}