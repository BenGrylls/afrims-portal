import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const PastExecutives: CollectionConfig = {
  slug: 'past-executives',
  defaultSort: '-orderNumber',
  labels: { singular: 'ทำเนียบผู้บังคับบัญชา', plural: 'ทำเนียบผู้บังคับบัญชา' },
  admin: {
    description: 'ทำเนียบผู้บังคับบัญชาตั้งแต่อดีตถึงปัจจุบัน (แสดงที่หน้า “ทำเนียบผู้บังคับบัญชา”)',
    defaultColumns: ['fullName', 'position', 'termPeriod', 'orderNumber'],
    listSearchableFields: ['fullName', 'position', 'termPeriod'],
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
    afterChange: [createAuditAfterChange('PastExecutives')],
    afterDelete: [createAuditAfterDelete('PastExecutives')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'orderNumber',
          label: 'ลำดับที่ในทำเนียบ',
          type: 'number',
          required: true,
          defaultValue: 1,
          admin: { style: { flex: '0 0 180px' }, description: 'เช่น 26 (เรียงเลขมากสุดขึ้นก่อน)' },
        },
        {
          name: 'termPeriod',
          label: 'วาระการดำรงตำแหน่ง (เช่น พ.ศ. 2566 - ปัจจุบัน)',
          type: 'text',
          localized: true,
          admin: { style: { flex: '1 1 0', minWidth: 0 } },
        },
      ],
    },
    { name: 'fullName', label: 'ยศ – ชื่อ – สกุล', type: 'text', localized: true, required: true },
    { name: 'position', label: 'ตำแหน่ง', type: 'text', localized: true, required: true },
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