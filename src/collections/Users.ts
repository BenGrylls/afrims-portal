import type { CollectionConfig } from 'payload'
import { ALL_MODULE_OPTIONS, canManageUsers } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'ผู้ใช้งาน', plural: 'ผู้ใช้งาน' },
  auth: {
    tokenExpiration: 1800, // Auto-logout ภายใน 30 นาที
    maxLoginAttempts: 5,   // ล็อกบัญชีเมื่อรหัสผิดเกิน 5 ครั้ง
    lockTime: 900 * 1000,
  },
  admin: {
    description: 'บัญชีเจ้าหน้าที่ที่เข้าหลังบ้านได้ พร้อมกำหนดสิทธิ์ว่าแต่ละคนแก้เมนูใดได้',
    defaultColumns: ['fullName', 'email', 'role', 'updatedAt'],
    listSearchableFields: ['fullName', 'email'],
    useAsTitle: 'fullName',
    group: 'ผู้ใช้งานและความปลอดภัย',
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: canManageUsers,
    update: canManageUsers,
    delete: ({ req: { user } }) => user?.role === 'super_admin',
  },
  hooks: {
    afterChange: [createAuditAfterChange('Users')],
    afterDelete: [createAuditAfterDelete('Users')],
  },
  fields: [
    { name: 'fullName', label: 'ยศ – ชื่อ – สกุล', type: 'text', required: true },
    {
      name: 'role',
      label: 'ระดับผู้ใช้งานหลัก',
      type: 'select',
      required: true,
      defaultValue: 'staff',
      options: [
        { label: 'Super Admin (สิทธิ์สูงสุดครบทุกส่วน)', value: 'super_admin' },
        { label: 'ผู้ดูแลระบบ (Admin — จัดการผู้ใช้และเนื้อหาได้)', value: 'admin' },
        { label: 'หัวหน้างาน / ผู้อนุมัติ (Approver)', value: 'approver' },
        { label: 'เจ้าหน้าที่ประจำกองงาน (กำหนดสิทธิ์รายเมนูด้านล่าง)', value: 'staff' },
      ],
    },
    {
      name: 'permissions',
      label: 'กำหนดสิทธิ์การแก้ไขรายเมนู (เลือกได้อิสระสำหรับเจ้าหน้าที่แต่ละคน)',
      type: 'select',
      hasMany: true,
      options: ALL_MODULE_OPTIONS,
      admin: {
        description: 'Super Admin และผู้ดูแลระบบ (Admin) สามารถติ๊กเลือกเมนูที่อนุญาตให้ผู้ใช้นี้เข้าถึงและแก้ไขได้',
      },
    },
  ],
}
