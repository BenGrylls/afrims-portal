import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { contentBlocksField } from '../fields/contentBlocks'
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
    {
      name: 'kind',
      label: 'ประเภทรายการ (ใช้แสดงป้ายในหน้ารายการ)',
      type: 'select',
      required: true,
      defaultValue: 'service',
      options: [
        { label: 'บริการตรวจ', value: 'service' },
        { label: 'ราคา / แพ็กเกจ', value: 'price' },
        { label: 'ขั้นตอน / คู่มือ', value: 'procedure' },
        { label: 'วิดีโอ', value: 'video' },
        { label: 'ลิงก์ไประบบภายนอก (เช่น นัดหมายออนไลน์)', value: 'link' },
      ],
    },
    { name: 'title', label: 'ชื่อรายการ', type: 'text', localized: true, required: true },
    { name: 'department', label: 'ห้องปฏิบัติการ / แผนกที่รับผิดชอบ', type: 'text', localized: true },
    { name: 'summary', label: 'สรุปสั้น ๆ (แสดงในหน้ารายการ 1–2 บรรทัด)', type: 'textarea', localized: true },
    { name: 'pdfDocument', label: 'ไฟล์ PDF หลัก เช่น โบรชัวร์/ตารางราคา (แสดงปุ่มดาวน์โหลดบนหัวหน้ารายละเอียด)', type: 'upload', relationTo: 'media' },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true } },
    {
      name: 'externalLink',
      label: 'ลิงก์ภายนอก (ถ้าเป็นประเภท "ลิงก์ไประบบภายนอก" กดจากหน้ารายการไปที่ลิงก์นี้ทันที)',
      type: 'text',
      validate: (v: unknown) => !v || (typeof v === 'string' && /^https?:\/\//i.test(v)) || 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://',
    },
    contentBlocksField,
    {
      type: 'collapsible',
      label: 'ข้อมูลรูปแบบเดิม (ใช้เมื่อยังไม่มีบล็อกด้านบน)',
      admin: { initCollapsed: true },
      fields: [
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
      ],
    },
  ],
}
