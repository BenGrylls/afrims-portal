import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const LabArticles: CollectionConfig = {
  slug: 'lab-articles',
  admin: {
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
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
      label: 'หมวดหน้าย่อย (อิงตามเมนูเดิมของ afrims.go.th ครบทั้ง 5 หน้าย่อย)',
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
    { name: 'title', label: 'ชื่อบทความ / บริการตรวจวิเคราะห์', type: 'text', localized: true, required: true },
    { name: 'department', label: 'แผนก / กองผู้รับผิดชอบ', type: 'text', localized: true, required: true },
    { name: 'summary', label: 'คำอธิบายย่อ', type: 'textarea', localized: true, required: true },
    { name: 'articleContent', label: 'เนื้อหาบทความฉบับเต็ม', type: 'richText', localized: true },
    {
      name: 'feeRates',
      label: 'ตารางอัตราค่าบริการ (ถ้ามี เช่น Rickettsia IFA)',
      type: 'array',
      fields: [
        { name: 'testItem', label: 'รายการทดสอบ', type: 'text', required: true },
        { name: 'price', label: 'อัตราค่าบริการ (บาท)', type: 'text', required: true },
      ],
    },
    mediaEmbedGroup,
    {
      name: 'pdfDocument',
      label: 'แนบไฟล์ PDF โบรชัวร์ / คู่มือ (ระบบจะแปลงแสดงเป็นรูปภาพเอกสารทีละหน้าอัตโนมัติ)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'renderedPdfPageUrls',
      label: 'รูปภาพหน้าเอกสาร PDF (สร้างอัตโนมัติ)',
      type: 'json',
      admin: { readOnly: true },
    },
    { name: 'externalLink', label: 'ลิงก์ไปยังเว็บไซต์ภายนอก (ถ้ามี)', type: 'text' },
  ],
}
