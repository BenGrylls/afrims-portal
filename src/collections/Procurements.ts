import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Procurements: CollectionConfig = {
  slug: 'procurements',
  admin: {
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: ({ req: { user } }) => (user ? true : { status: { equals: 'published' } }),
    create: hasModulePermission('procurement'),
    update: hasModulePermission('procurement'),
    delete: hasModulePermission('approval'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('Procurements')],
    afterDelete: [createAuditAfterDelete('Procurements')],
  },
  fields: [
    { name: 'title', label: 'ชื่อประกาศจัดซื้อจัดจ้าง', type: 'text', required: true },
    {
      name: 'category',
      label: 'หมวดหมู่ (ครบ 6 หน้าย่อยตามเว็บเดิม)',
      type: 'select',
      required: true,
      options: [
        { label: 'ประกาศแผนจัดซื้อจัดจ้าง', value: 'plan' },
        { label: 'ประกาศร่างขอบเขตงาน (TOR)', value: 'tor' },
        { label: 'ประกาศเชิญชวน', value: 'invitation' },
        { label: 'ประกาศราคากลาง', value: 'median_price' },
        { label: 'ประกาศผู้ชนะการเสนอราคา', value: 'winner' },
        { label: 'ข้อมูลสาระสำคัญในสัญญา', value: 'contract' },
      ],
    },
    { name: 'fiscalYear', label: 'ปีงบประมาณ (พ.ศ.)', type: 'text', required: true, defaultValue: '2569' },
    { name: 'budgetAmount', label: 'วงเงินงบประมาณ (บาท)', type: 'text' },
    { name: 'publishedDate', label: 'วันที่ประกาศ', type: 'date', required: true },
    {
      name: 'pdfFile',
      label: 'ไฟล์เอกสาร PDF (ผู้เข้าชมสามารถกดเปิดอ่านบนเว็บและกดดาวน์โหลดได้)',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'renderedPdfPageUrls',
      label: 'รูปภาพตัวอย่างหน้า PDF (สร้างอัตโนมัติ)',
      type: 'json',
      admin: { readOnly: true },
    },
    {
      name: 'status',
      label: 'สถานะการเผยแพร่ (Approval Workflow)',
      type: 'select',
      defaultValue: 'review',
      options: [
        { label: 'ฉบับร่าง (Draft)', value: 'draft' },
        { label: 'รอหัวหน้างานอนุมัติ (Review)', value: 'review' },
        { label: 'เผยแพร่ขึ้นหน้าเว็บ (Published)', value: 'published' },
      ],
    },
  ],
}
