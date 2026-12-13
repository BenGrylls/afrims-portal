import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const ExternalLinks: CollectionConfig = {
  slug: 'external-links',
  labels: { singular: 'ลิงก์', plural: 'ลิงก์หน่วยงานที่เกี่ยวข้อง' },
  admin: {
    description: 'แสดงท้ายเว็บไซต์ในหัวข้อ “หน่วยงานที่เกี่ยวข้อง” เรียงตามลำดับที่กำหนด',
    defaultColumns: ['label', 'url', 'sortOrder'],
    listSearchableFields: ['label'],
    useAsTitle: 'label',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('projects'),
    update: hasModulePermission('projects'),
    delete: hasModulePermission('projects'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('ExternalLinks')],
    afterDelete: [createAuditAfterDelete('ExternalLinks')],
  },
  fields: [
    { name: 'label', label: 'ชื่อเมนูลิงก์ภายนอก', type: 'text', localized: true, required: true },
    {
      name: 'url',
      label: 'URL ปลายทาง (ต้องขึ้นต้นด้วย https://)',
      type: 'text',
      required: true,
      validate: (val?: string | null) =>
        val && /^https:\/\//i.test(val) ? true : 'กรุณาระบุ URL ที่ขึ้นต้นด้วย https:// เพื่อความปลอดภัย',
    },
    { name: 'sortOrder', label: 'ลำดับการแสดงผล', type: 'number', defaultValue: 1 },
  ],
}
