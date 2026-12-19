import type { CollectionConfig, Where } from 'payload'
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
    // staff/approver อ่านได้เฉพาะข้อมูลบัญชีของตัวเอง ป้องกันการดึงรายชื่อผู้ใช้ทั้งหมดผ่าน API
    read: ({ req: { user } }) => {
      if (!user) return false
      if (user.role === 'super_admin' || user.role === 'admin') return true
      return { id: { equals: user.id } }
    },
    create: canManageUsers,
    // admin แก้ไขได้เฉพาะบัญชีที่ไม่ใช่ super_admin ส่วน staff/approver แก้ได้เฉพาะข้อมูลส่วนตัวของตัวเอง
    update: ({ req: { user } }): boolean | Where => {
      if (!user) return false
      if (user.role === 'super_admin') return true
      if (user.role === 'admin') {
        return { role: { not_equals: 'super_admin' } }
      }
      return { id: { equals: user.id } }
    },
    delete: ({ req: { user } }) => user?.role === 'super_admin',
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        const actor = req.user
        // อนุญาตเมื่อสร้างผู้ใช้คนแรกของระบบหรือเรียกผ่าน Local API
        if (!actor) return data

        if (actor.role !== 'super_admin') {
          if (data?.role === 'super_admin') {
            throw new Error('เฉพาะผู้ดูแลสูงสุด (Super Admin) เท่านั้นที่สามารถกำหนดสิทธิ์ Super Admin ได้')
          }
          if (originalDoc?.role === 'super_admin') {
            throw new Error('ไม่สามารถแก้ไขบัญชีผู้ดูแลสูงสุด (Super Admin) ได้')
          }
          if (originalDoc?.id && originalDoc.id === actor.id && data?.role && data.role !== actor.role) {
            throw new Error('ไม่สามารถเปลี่ยนระดับสิทธิ์ของบัญชีตนเองได้')
          }
        }

        // super_admin และ admin มีสิทธิ์ครบทุกเมนูอยู่แล้ว ไม่ต้องเก็บค่า permissions รายเมนู
        if (data?.role === 'super_admin' || data?.role === 'admin') {
          data.permissions = []
        }

        return data
      },
    ],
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
      access: {
        create: ({ req: { user } }) => user?.role === 'super_admin' || user?.role === 'admin',
        update: ({ req: { user } }) => user?.role === 'super_admin' || user?.role === 'admin',
      },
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
      access: {
        create: ({ req: { user } }) => user?.role === 'super_admin' || user?.role === 'admin',
        update: ({ req: { user } }) => user?.role === 'super_admin' || user?.role === 'admin',
      },
      admin: {
        condition: (data) => data?.role !== 'super_admin' && data?.role !== 'admin',
        description: 'เลือกเมนูที่อนุญาตให้เจ้าหน้าที่หรือผู้อนุมัติเข้าถึงและแก้ไขได้ (Admin และ Super Admin มีสิทธิ์ครบทุกเมนูอัตโนมัติ)',
      },
    },
  ],
}