import type { Access } from 'payload'

export type ModuleKey =
  | 'site_settings' // หน้าแรก, แบนเนอร์, ข้อมูลติดต่อเรา
  | 'about'         // เกี่ยวกับเรา (4 หน้าย่อย)
  | 'executives'    // ผู้บริหาร & ทำเนียบ
  | 'divisions'     // หน่วยงานภายใน
  | 'labs'          // บริการตรวจทางห้องปฏิบัติการและอัตราค่าบริการ
  | 'procurement'   // ประกาศจัดซื้อจัดจ้าง & สื่อประชาสัมพันธ์/จดหมายข่าว
  | 'approval'      // สิทธิ์อนุมัติเผยแพร่ (Publish)
  | 'projects'      // ข่าวประชาสัมพันธ์, รายงานประจำปี, โครงการเด่น & ลิงก์ภายนอก
  | 'calendar'      // ปฏิทินกิจกรรม
  | 'users'         // จัดการผู้ใช้งานและกำหนดสิทธิ์ (สงวนเฉพาะ Admin/Super Admin)
  | 'audit'         // ดูบันทึก Audit Log

export const ALL_MODULE_OPTIONS: { label: string; value: ModuleKey }[] = [
  { label: 'หน้าแรก, แบนเนอร์ & ข้อมูลติดต่อเรา', value: 'site_settings' },
  { label: 'เกี่ยวกับเรา (4 หน้าย่อย)', value: 'about' },
  { label: 'ผู้บริหาร & ทำเนียบผู้บังคับบัญชา', value: 'executives' },
  { label: 'หน่วยงานภายใน (ภารกิจ ผังผู้บริหาร แผนกย่อย)', value: 'divisions' },
  { label: 'บริการตรวจทางห้องปฏิบัติการและอัตราค่าบริการ', value: 'labs' },
  { label: 'ประกาศจัดซื้อจัดจ้าง & สื่อประชาสัมพันธ์/จดหมายข่าว', value: 'procurement' },
  { label: 'อนุมัติการเผยแพร่ข้อมูล (Approver)', value: 'approval' },
  { label: 'ข่าวประชาสัมพันธ์, รายงานประจำปี, โครงการเด่น & ลิงก์ภายนอก', value: 'projects' },
  { label: 'ปฏิทินกิจกรรม', value: 'calendar' },
  { label: 'จัดการผู้ใช้งานและกำหนดสิทธิ์ (สงวนเฉพาะ Admin/Super Admin)', value: 'users' },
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