import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const LabArticles: CollectionConfig = {
  slug: 'lab-articles',
  admin: {
    useAsTitle: 'title',
    group: 'บริการและวิชาการ',
  },
  access: {
    read: () => true,
    create: hasModulePermission('labs'),
    update: hasModulePermission('labs'),
    delete: hasModulePermission('labs'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('LabArticles')],
    afterDelete: [createAuditAfterDelete('LabArticles')],
  },
  fields: [
    {
      name: 'subPageCategory',
      label: 'หมวดหมู่บริการห้องปฏิบัติการ (5 หมวด)',
      type: 'select',
      required: true,
      options: [
        { label: '1. การตรวจวินิจฉัยโรคติดเชื้อ', value: 'infectious' },
        { label: '2. การตรวจสุขภาพประจำปี', value: 'health' },
        { label: '3. การตรวจวิเคราะห์สารเสพติด', value: 'narcotics' },
        { label: '4. การตรวจวิเคราะห์สิ่งแวดล้อม', value: 'environment' },
        { label: '5. คู่มือการเก็บ และส่งตรวจ ตัวอย่างทางห้องปฏิบัติการ', value: 'manual' },
      ],
    },
    { name: 'title', label: 'ชื่อบทความ / บริการตรวจ', type: 'text', localized: true, required: true },
    { name: 'department', label: 'ห้องปฏิบัติการ / แผนกที่รับผิดชอบ', type: 'text', localized: true },
    { name: 'summary', label: 'สรุปย่อหน้าการ์ด', type: 'textarea', localized: true },
    { name: 'detailsText', label: 'รายละเอียดฉบับเต็ม (ชนิดสิ่งส่งตรวจ / เวลาทำการ / การติดต่อ)', type: 'textarea', localized: true },
    { name: 'content', label: 'เนื้อหาเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
    {
      name: 'feeRates',
      label: 'ตารางอัตราค่าบริการ (ถ้ามี)',
      type: 'array',
      fields: [
        { name: 'testItem', label: 'รายการทดสอบ', type: 'text', localized: true, required: true },
        { name: 'price', label: 'อัตราค่าบริการ (เช่น 700 บาท)', type: 'text', localized: true, required: true },
      ],
    },
    mediaEmbedGroup,
    { name: 'pdfDocument', label: 'แนบไฟล์คู่มือ / โบรชัวร์ (PDF)', type: 'upload', relationTo: 'media' },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true } },
    { name: 'externalLink', label: 'ลิงก์ภายนอกที่เกี่ยวข้อง', type: 'text' },
  ],
}