import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Executives: CollectionConfig = {
  slug: 'executives',
  labels: { singular: 'ผู้บังคับบัญชา', plural: 'ผู้บังคับบัญชาและทำเนียบ' },
  admin: {
    description: 'แสดงที่หน้า “ผู้บังคับบัญชา” และ “ทำเนียบผู้บังคับบัญชา” — เลือกประเภทรายการในฟอร์ม',
    defaultColumns: ['fullName', 'position', 'recordType', 'orderNumber'],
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
      label: 'ประเภทข้อมูลผู้บริหาร (2 หน้าย่อย)',
      type: 'select',
      required: true,
      defaultValue: 'current',
      options: [
        { label: '1. ผู้บังคับบัญชาปัจจุบัน', value: 'current' },
        { label: '2. ทำเนียบผู้บังคับบัญชา (อดีต - ปัจจุบัน)', value: 'directory' },
      ],
    },
    { name: 'orderNumber', label: 'ลำดับการจัดเรียง / ลำดับทำเนียบ', type: 'number', required: true, defaultValue: 1 },
    { name: 'fullName', label: 'ยศ – ชื่อ – สกุล', type: 'text', localized: true, required: true },
    { name: 'position', label: 'ตำแหน่ง', type: 'text', localized: true, required: true },
    { name: 'termPeriod', label: 'วาระการดำรงตำแหน่ง (สำหรับทำเนียบ)', type: 'text', localized: true },
    mediaEmbedGroup,
  ],
}