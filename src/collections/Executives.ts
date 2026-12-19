import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Executives: CollectionConfig = {
  slug: 'executives',
  labels: { singular: 'ผู้บังคับบัญชาปัจจุบัน', plural: 'ผู้บังคับบัญชาปัจจุบัน' },
  admin: {
    description: 'รายชื่อผู้บังคับบัญชาปัจจุบัน (แสดงที่หน้า “ผู้บังคับบัญชา”)',
    defaultColumns: ['fullName', 'position', 'orderNumber'],
    listSearchableFields: ['fullName', 'position'],
    useAsTitle: 'fullName',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('executives'),
    update: hasModulePermission('executives'),
    delete: hasModulePermission('executives'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('Executives')],
    afterDelete: [createAuditAfterDelete('Executives')],
  },
  fields: [
    {
      name: 'recordType',
      label: 'ประเภทข้อมูลผู้บริหาร',
      type: 'select',
      required: true,
      defaultValue: 'current',
      admin: { hidden: true },
      options: [
        { label: '1. ผู้บังคับบัญชาปัจจุบัน', value: 'current' },
        { label: '2. ทำเนียบผู้บังคับบัญชา (อดีต - ปัจจุบัน)', value: 'directory' },
      ],
    },
    { name: 'orderNumber', label: 'ลำดับการจัดเรียง (1 = ผู้อำนวยการ)', type: 'number', required: true, defaultValue: 1 },
    { name: 'fullName', label: 'ยศ – ชื่อ – สกุล', type: 'text', localized: true, required: true },
    { name: 'position', label: 'ตำแหน่ง', type: 'text', localized: true, required: true },
    { name: 'termPeriod', label: 'วาระการดำรงตำแหน่ง', type: 'text', localized: true, admin: { hidden: true } },
    {
      name: 'mediaAttachment',
      label: 'รูปภาพผู้บังคับบัญชา',
      type: 'group',
      fields: [
        {
          name: 'uploadedMedia',
          label: 'อัปโหลดรูปภาพ (JPG, PNG, WebP)',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image/' } },
          admin: {
            description: 'แนะนำภาพแนวตั้ง สัดส่วน 3:4 หรือ 4:5 (ระบบย่อขนาดเป็น WebP อัตโนมัติ)',
          },
        },
        {
          name: 'externalVideoUrl',
          type: 'text',
          admin: { hidden: true },
        },
      ],
    },
  ],
}