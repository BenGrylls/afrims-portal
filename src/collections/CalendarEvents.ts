import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { importHolidaysHandler } from '../lib/holidayImport'

export const CalendarEvents: CollectionConfig = {
  slug: 'calendar-events',
  labels: { singular: 'กิจกรรม', plural: 'ปฏิทินกิจกรรม' },
  admin: {
    description: 'แสดงที่หน้า “ปฏิทินกิจกรรม” และส่วน “กิจกรรมที่กำลังมาถึง” ในหน้าแรก',
    defaultColumns: ['eventDate', 'title', 'eventType'],
    listSearchableFields: ['title'],
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
    components: { beforeList: ['/components/admin/HolidayImport#HolidayImport'] },
  },
  endpoints: [{ path: '/import-holidays', method: 'post', handler: importHolidaysHandler }],
  access: {
    read: () => true,
    create: hasModulePermission('calendar'),
    update: hasModulePermission('calendar'),
    delete: hasModulePermission('calendar'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('CalendarEvents')],
    afterDelete: [createAuditAfterDelete('CalendarEvents')],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'eventType',
          label: 'ประเภทวันในปฏิทิน',
          type: 'select',
          required: true,
          defaultValue: 'cms_event',
          admin: { width: '50%' },
          options: [
            { label: 'กิจกรรมสถาบัน (CMS)', value: 'cms_event' },
            { label: 'วันหยุดราชการไทย', value: 'public_holiday' },
          ],
        },
        {
          name: 'eventDate',
          label: 'วันที่จัดกิจกรรม',
          type: 'date',
          required: true,
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
            components: { Field: '/components/admin/ThaiDateField#ThaiDateField' },
          },
        },
      ],
    },
    { name: 'title', label: 'ชื่อกิจกรรม / วันหยุด', type: 'text', localized: true, required: true },
    { name: 'description', label: 'รายละเอียดเพิ่มเติม', type: 'textarea', localized: true },
    {
      name: 'externalUrl',
      label: 'ลิงก์รายละเอียดเพิ่มเติม (ถ้ามี)',
      type: 'text',
      admin: { description: 'ขึ้นต้นด้วย http:// หรือ https://' },
      validate: (v: unknown) =>
        !v || (typeof v === 'string' && /^https?:\/\//i.test(v)) || 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://',
    },
  ],
}