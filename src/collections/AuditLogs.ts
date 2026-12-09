import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    useAsTitle: 'targetTitle',
    group: 'ผู้ใช้งานและความปลอดภัย',
  },
  access: {
    read: hasModulePermission('audit'),
    create: () => false, // สร้างผ่าน System Hook เท่านั้น
    update: () => false, // ห้ามแก้ไขประวัติย้อนหลัง (Immutable)
    delete: () => false, // ห้ามลบประวัติย้อนหลัง
  },
  fields: [
    { name: 'actorEmail', label: 'ผู้ดำเนินการ', type: 'text', required: true },
    { name: 'actorRole', label: 'บทบาท', type: 'text' },
    { name: 'action', label: 'การกระทำ', type: 'text', required: true },
    { name: 'module', label: 'ส่วนงานที่แก้ไข', type: 'text', required: true },
    { name: 'targetTitle', label: 'รายการที่แก้ไข', type: 'text', required: true },
    { name: 'ipAddress', label: 'IP Address', type: 'text' },
  ],
}
