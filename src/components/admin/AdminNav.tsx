import React from 'react'
import { AdminNavClient } from './AdminNavClient'
import { NAV_GROUPS, ROLE_LABELS, userCan } from '@/lib/adminMap'

/**
 * แถบเมนูหลังบ้านแบบใหม่ (แทนเมนูอัตโนมัติของ Payload)
 * - จัดกลุ่มตามงานที่ทำ ใช้ชื่อภาษาไทย
 * - แสดงเฉพาะเมนูที่บัญชีนี้มีสิทธิ์แก้ไข เจ้าหน้าที่จึงเห็นเมนูน้อยลงมาก
 */
export const AdminNav = (props: { user?: any }) => {
  const user = props.user
  const groups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => userCan(user, i.module)),
  })).filter((g) => g.items.length > 0)

  return (
    <AdminNavClient
      groups={groups}
      userName={user?.fullName || user?.email || ''}
      roleLabel={ROLE_LABELS[user?.role as string] || ''}
    />
  )
}
