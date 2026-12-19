import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const News: CollectionConfig = {
  slug: 'news',
  labels: {
    singular: 'ข่าวประชาสัมพันธ์และกิจกรรม',
    plural: 'ข่าวประชาสัมพันธ์และกิจกรรม',
  },
  admin: {
    description: 'ข่าวประชาสัมพันธ์และกิจกรรมของสถาบัน — หากกรอก “วันที่จัดกิจกรรม” ระบบจะนำไปแสดงในหน้าปฏิทินให้อัตโนมัติ',
    defaultColumns: ['title', 'tag', 'eventDate', 'publishedDate', 'updatedAt'],
    listSearchableFields: ['title', 'tag', 'summary'],
    useAsTitle: 'title',
    group: 'งานที่ทำบ่อย',
  },
  access: {
    read: () => true,
    create: hasModulePermission('projects'),
    update: hasModulePermission('projects'),
    delete: hasModulePermission('projects'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('News')],
    afterDelete: [createAuditAfterDelete('News')],
  },
  fields: [
    {
      name: 'title',
      label: 'หัวข้อข่าวประชาสัมพันธ์ / กิจกรรม',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tag',
          label: 'ป้ายกำกับ / ปี พ.ศ. (เช่น NEWS หรือ 2569)',
          type: 'text',
          required: true,
          defaultValue: () => String(new Date().getFullYear() + 543),
          admin: { width: '50%' },
        },
        {
          name: 'publishedDate',
          label: 'วันที่เผยแพร่ (ถ้าเว้นว่างจะใช้วันที่สร้าง)',
          type: 'date',
          defaultValue: () => new Date().toISOString(),
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' }, components: { Field: '/components/admin/ThaiDateField#ThaiDateField' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'eventDate',
          label: 'วันที่จัดกิจกรรม (กรอกเพื่อขึ้นปฏิทินอัตโนมัติ)',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' }, components: { Field: '/components/admin/ThaiDateField#ThaiDateField' } },
        },
        {
          name: 'eventEndDate',
          label: 'ถึงวันที่ (กรณีจัดหลายวัน — เว้นว่างได้)',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' }, components: { Field: '/components/admin/ThaiDateField#ThaiDateField' } },
          validate: (val: unknown, { siblingData }: { siblingData?: any }) => {
            if (!val || !siblingData?.eventDate) return true
            return new Date(val as string) >= new Date(siblingData.eventDate) || 'วันสิ้นสุดต้องไม่ก่อนวันที่จัดกิจกรรม'
          },
        },
      ],
    },
    {
      name: 'summary',
      label: 'คำอธิบายย่อ (แสดงบนการ์ดหน้าแรก)',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      name: 'content',
      label: 'เนื้อหาข่าวฉบับเต็ม',
      type: 'richText',
      localized: true,
    },
    {
      name: 'externalUrl',
      label: 'ลิงก์เพิ่มเติมภายนอก (ถ้ามี)',
      type: 'text',
    },
    mediaEmbedGroup,
    {
      name: 'album',
      label: 'อัลบั้มภาพกิจกรรม (เลือกได้หลายรูปพร้อมกัน — ลากสลับลำดับได้)',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
    },
  ],
}