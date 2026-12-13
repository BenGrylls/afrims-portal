import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Divisions: CollectionConfig = {
  slug: 'divisions',
  labels: { singular: 'หน่วยงาน', plural: 'หน่วยงานภายใน' },
  admin: {
    description: 'แสดงที่หน้า กองอำนวยการ กองวิจัย กองวิเคราะห์ และหน่วยงานอื่น ๆ',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    listSearchableFields: ['title'],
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
      label: 'หมวดหน่วยงานภายใน (4 กองหลัก)',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: '1. กองอำนวยการ', value: 'admin' },
        { label: '2. กองวิจัย', value: 'research' },
        { label: '3. กองวิเคราะห์', value: 'analysis' },
        { label: '4. หน่วยงานอื่น ๆ', value: 'others' },
      ],
    },
    { name: 'title', label: 'ชื่อหน่วยงาน', type: 'text', localized: true, required: true },
    { name: 'summary', label: 'ภารกิจและหน้าที่หลักของกอง', type: 'textarea', localized: true },
    { name: 'overview', label: 'รายละเอียดเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
    {
      name: 'subUnits',
      label: 'แผนก / หน่วยงานย่อยในสังกัด',
      type: 'array',
      fields: [
        { name: 'unitName', label: 'ชื่อแผนก / หน่วยย่อย', type: 'text', localized: true, required: true },
        { name: 'description', label: 'ขอบเขตงานและภารกิจ', type: 'textarea', localized: true },
        { name: 'externalUrl', label: 'ลิงก์ภายนอก (ถ้ามี)', type: 'text' },
      ],
    },
    mediaEmbedGroup,
    { name: 'pdfDocument', label: 'เอกสารแนะนำหน่วยงาน (PDF)', type: 'upload', relationTo: 'media' },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}