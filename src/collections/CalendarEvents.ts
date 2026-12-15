import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { importHolidaysHandler } from '../lib/holidayImport'

export const CalendarEvents: CollectionConfig = {
  slug: 'calendar-events',
  labels: { singular: 'กิจกรรม', plural: 'ปฏิทินกิจกรรม' },
  admin: {
    description: 'แสดงที่หน้า “ปฏิทินกิจกรรม” และส่วน “กิจกรรมที่กำลังมาถึง” ในหน้าแรก',
    defaultColumns: ['title', 'eventDate', 'eventType'],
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
    { name: 'title', label: 'ชื่อกิจกรรม / วันหยุด', type: 'text', localized: true, required: true },
    { name: 'eventDate', label: 'วันที่จัดกิจกรรม', type: 'date', required: true },
    {
      name: 'eventType',
      label: 'ประเภทวันในปฏิทิน',
      type: 'select',
      required: true,
      defaultValue: 'cms_event',
      options: [
        { label: 'กิจกรรมสถาบัน (CMS)', value: 'cms_event' },
        { label: 'วันหยุดราชการไทย', value: 'public_holiday' },
      ],
    },
    { name: 'description', label: 'รายละเอียดเพิ่มเติม', type: 'textarea', localized: true },
    { name: 'externalUrl', label: 'ลิงก์รายละเอียดเพิ่มเติม (ถ้ามี)', type: 'text' },
  ],
}
