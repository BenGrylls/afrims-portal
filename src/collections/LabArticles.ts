import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { contentBlocksField } from '../fields/contentBlocks'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const LabArticles: CollectionConfig = {
  slug: 'lab-articles',
  labels: { singular: 'รายการบริการตรวจแล็บ', plural: 'บริการตรวจทางห้องปฏิบัติการ' },
  admin: {
    useAsTitle: 'title',
    group: 'บริการและวิชาการ',
    defaultColumns: ['orderNumber', 'title', 'subPageCategory', 'kind', 'department', 'updatedAt'],
    listSearchableFields: ['title', 'department'],
    description: 'เพิ่ม แก้ไข ลบ และจัดลำดับรายการบริการตรวจทางห้องปฏิบัติการ (ทุกรายการย่อยลงข้อมูลในแพลตเทิร์นเดียวกัน)',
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
      type: 'row',
      fields: [
        {
          name: 'subPageCategory',
          label: 'หมวดหมู่บริการ (5 หมวด)',
          type: 'select',
          required: true,
          admin: { width: '50%' },
          options: [
            { label: '1. การตรวจวินิจฉัยโรคติดเชื้อ', value: 'infectious' },
            { label: '2. การตรวจสุขภาพประจำปี', value: 'health' },
            { label: '3. การตรวจวิเคราะห์สารเสพติด', value: 'narcotics' },
            { label: '4. การตรวจวิเคราะห์สิ่งแวดล้อม', value: 'environment' },
            { label: '5. คู่มือการเก็บ และส่งตรวจตัวอย่าง', value: 'manual' },
          ],
        },
        {
          name: 'kind',
          label: 'ประเภทรายการ',
          type: 'select',
          required: true,
          defaultValue: 'service',
          admin: { width: '30%' },
          options: [
            { label: 'บริการตรวจ', value: 'service' },
            { label: 'ราคา / แพ็กเกจ', value: 'price' },
            { label: 'ขั้นตอน / คู่มือ', value: 'procedure' },
            { label: 'วิดีโอ', value: 'video' },
            { label: 'ลิงก์ระบบภายนอก', value: 'link' },
          ],
        },
        {
          name: 'orderNumber',
          label: 'ลำดับแสดงผล',
          type: 'number',
          defaultValue: 10,
          admin: { width: '20%', description: 'เลขน้อยขึ้นก่อน' },
        },
      ],
    },
    { name: 'title', label: 'ชื่อรายการบริการ', type: 'text', localized: true, required: true },
    { name: 'department', label: 'ห้องปฏิบัติการ / แผนกที่รับผิดชอบ', type: 'text', localized: true },
    { name: 'summary', label: 'คำอธิบายย่อ (แสดงบนการ์ด 1–2 บรรทัด)', type: 'textarea', localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'pdfDocument',
          label: 'ไฟล์ PDF หลัก (โบรชัวร์ / ตารางราคา / แบบฟอร์ม)',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
        {
          name: 'externalLink',
          label: 'ลิงก์ระบบภายนอก (ถ้ามี)',
          type: 'text',
          admin: { width: '50%', description: 'ขึ้นต้นด้วย http:// หรือ https://' },
          validate: (v: unknown) =>
            !v || (typeof v === 'string' && /^https?:\/\//i.test(v)) || 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://',
        },
      ],
    },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
    {
      name: 'showSampleGuide',
      label: 'แสดงกล่อง "การส่งตัวอย่าง / ติดต่อสอบถาม" ท้ายหน้า',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'ติ๊กเลือกเฉพาะรายการที่เกี่ยวกับการส่งตัวอย่างตรวจทางห้องปฏิบัติการ',
      },
    },
    contentBlocksField,
    {
      type: 'collapsible',
      label: 'ข้อมูลรูปแบบเดิม (พับเก็บเพื่อรองรับข้อมูลเก่า — รายการใหม่แนะนำใช้บล็อกด้านบน)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'detailsText', label: 'รายละเอียดฉบับเต็ม', type: 'textarea', localized: true },
        { name: 'content', label: 'เนื้อหาเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
        {
          name: 'feeRates',
          label: 'ตารางอัตราค่าบริการ',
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