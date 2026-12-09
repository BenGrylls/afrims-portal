import type { Access } from 'payload'

export type ModuleKey =
  | 'site_settings' // หน้าแรก, แบนเนอร์, ข้อมูลติดต่อเรา
  | 'about'         // เกี่ยวกับเรา (4 หน้าย่อย)
  | 'executives'    // ผู้บริหาร & ทำเนียบ
  | 'divisions'     // หน่วยงานภายใน (4 กอง)
  | 'labs'          // การตรวจทางห้องปฏิบัติการ (5 หน้าย่อย)
  | 'procurement'   // ประกาศจัดซื้อจัดจ้าง (6 หมวด)
  | 'approval'      // สิทธิ์อนุมัติเผยแพร่ (Publish)
  | 'projects'      // โครงการเด่น, รายงานประจำปี & ลิงก์ภายนอก
  | 'calendar'      // ปฏิทินกิจกรรม
  | 'users'         // จัดการผู้ใช้งานและกำหนดสิทธิ์
  | 'audit'         // ดูบันทึก Audit Log

export const ALL_MODULE_OPTIONS: { label: string; value: ModuleKey }[] = [
  { label: 'หน้าแรก, แบนเนอร์ & ข้อมูลติดต่อเรา', value: 'site_settings' },
  { label: 'เกี่ยวกับเรา (4 หน้าย่อย)', value: 'about' },
  { label: 'ผู้บริหาร & ทำเนียบผู้บังคับบัญชา', value: 'executives' },
  { label: 'หน่วยงานภายใน (4 กองงาน)', value: 'divisions' },
  { label: 'การตรวจทางห้องปฏิบัติการ (5 หน้าย่อย)', value: 'labs' },
  { label: 'ประกาศจัดซื้อจัดจ้าง (6 หมวดย่อย)', value: 'procurement' },
  { label: 'อนุมัติการเผยแพร่ข้อมูล (Approver)', value: 'approval' },
  { label: 'โครงการเด่น, รายงานประจำปี & ลิงก์ภายนอก', value: 'projects' },
  { label: 'ปฏิทินกิจกรรม', value: 'calendar' },
  { label: 'จัดการผู้ใช้งานและกำหนดสิทธิ์ (Admin/Super Admin)', value: 'users' },
  { label: 'ดูบันทึกการใช้งาน (Audit Log)', value: 'audit' },
]

// ตรวจสอบว่าผู้ใช้เป็น Super Admin หรือ Admin หรือได้รับสิทธิ์ในเมนูนั้น
export const hasModulePermission = (moduleKey: ModuleKey): Access => {
  return ({ req: { user } }) => {
    if (!user) return false
    if (user.role === 'super_admin' || user.role === 'admin') return true
    const perms: string[] = Array.isArray(user.permissions) ? user.permissions : []
    return perms.includes(moduleKey)
  }
}

// เฉพาะ Super Admin และผู้ดูแลระบบ (Admin) เท่านั้นที่เพิ่ม/แก้ไข User และกำหนดสิทธิ์ได้
export const canManageUsers: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'super_admin' || user.role === 'admin'
}
