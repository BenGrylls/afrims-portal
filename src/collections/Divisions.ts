import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Divisions: CollectionConfig = {
  slug: 'divisions',
  admin: {
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('divisions'),
    update: hasModulePermission('divisions'),
    delete: hasModulePermission('divisions'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('Divisions')],
    afterDelete: [createAuditAfterDelete('Divisions')],
  },
  fields: [
    {
      name: 'slug',
      label: 'รหัสหน้าย่อยหน่วยงานภายใน (4 หน้าย่อย)',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: '1. กองอำนวยการ (admin)', value: 'admin' },
        { label: '2. กองวิจัย (research)', value: 'research' },
        { label: '3. กองวิเคราะห์ (analysis)', value: 'analysis' },
        { label: '4. หน่วยงานอื่น ๆ (others)', value: 'others' },
      ],
    },
    { name: 'title', label: 'ชื่อกอง / หน่วยงาน', type: 'text', localized: true, required: true },
    { name: 'mission', label: 'ภารกิจและหน้าที่หลัก', type: 'richText', localized: true },
    {
      name: 'subUnits',
      label: 'แผนกย่อย / หน่วยงานในสังกัด',
      type: 'array',
      fields: [
        { name: 'unitName', label: 'ชื่อแผนก/หน่วยย่อย', type: 'text', localized: true, required: true },
        { name: 'description', label: 'รายละเอียดหน้าที่', type: 'textarea', localized: true, required: true },
        { name: 'externalUrl', label: 'ลิงก์ไปยังเว็บภายนอก (ถ้ามี)', type: 'text' },
      ],
    },
    mediaEmbedGroup,
    {
      name: 'pdfDocument',
      label: 'แนบไฟล์ PDF โครงสร้าง/ภารกิจ (แสดงเป็นภาพเอกสาร)',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true } },
  ],
}
