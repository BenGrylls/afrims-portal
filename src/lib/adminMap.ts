import type { ModuleKey } from './rbac'

/**
 * แผนผังเมนูหลังบ้าน — จัดตาม "งานที่เจ้าหน้าที่ต้องทำ" ไม่ใช่ตามชื่อตารางในฐานข้อมูล
 * ใช้ร่วมกันระหว่างแถบเมนูด้านข้าง (AdminNav) และหน้าแรกของ Admin (AdminDashboard)
 */
export type AdminModule = ModuleKey | 'any'

export type IconName =
  | 'home' | 'news' | 'doc' | 'calendar' | 'report' | 'flask' | 'people' | 'building'
  | 'info' | 'link' | 'settings' | 'image' | 'shield' | 'history'

export const ICON_PATHS: Record<IconName, string> = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  news: 'M4 5h13a1 1 0 011 1v13H6a2 2 0 01-2-2zM18 9h2v8a2 2 0 01-2 2M8 9h6M8 13h6',
  doc: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6',
  calendar: 'M8 3v4M16 3v4M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  report: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3',
  people: 'M16 20v-1a4 4 0 00-4-4H8a4 4 0 00-4 4v1M10 11a3 3 0 100-6 3 3 0 000 6M20 20v-1a3 3 0 00-2-2.8M16 5.2a3 3 0 010 5.6',
  building: 'M4 21V5l8-2 8 2v16M9 21v-4h6v4M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01',
  info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  settings: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  image: 'M4 5h16v14H4zM8 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3M4 17l5-5 4 4 3-3 4 4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  history: 'M12 7v5l3 2M21 12a9 9 0 11-3-6.7M21 4v5h-5',
}

export interface AdminItem {
  id: string
  label: string
  icon: IconName
  /** เส้นทางในหลังบ้าน (อาจมี query สำหรับกรองรายการ) */
  href: string
  /** ถ้ามี: ถือว่าเมนูนี้ "กำลังเปิดอยู่" เมื่อ URL มี query ตรงกับค่านี้ */
  matchQuery?: string
  /** ใช้เป็นเมนูที่ถูกเลือกเมื่ออยู่หน้าแก้ไขรายการ (ไม่มี query) ของ collection เดียวกัน */
  defaultForBase?: boolean
  module: AdminModule
}

export interface AdminGroup {
  id: string
  label: string
  items: AdminItem[]
}

const C = '/admin/collections'
const G = '/admin/globals'

export const NAV_GROUPS: AdminGroup[] = [
  {
    id: 'daily',
    label: 'งานที่ทำบ่อย',
    items: [
      { id: 'news', label: 'ข่าวประชาสัมพันธ์และกิจกรรม', icon: 'news', href: `${C}/news`, module: 'projects' },
      { id: 'procurement', label: 'ประกาศจัดซื้อจัดจ้าง', icon: 'doc', href: `${C}/procurements`, module: 'procurement' },
      { id: 'newsletter', label: 'สื่อประชาสัมพันธ์ / จดหมายข่าว', icon: 'doc', href: `${C}/newsletters`, module: 'projects' },
      { id: 'calendar', label: 'ปฏิทินกิจกรรม', icon: 'calendar', href: `${C}/calendar-events`, module: 'calendar' },
      { id: 'reports', label: 'รายงานประจำปี', icon: 'report', href: `${C}/projects-and-reports?where[itemType][equals]=annual_report`, matchQuery: '[equals]=annual_report', module: 'projects' },
    ],
  },
  {
    id: 'content',
    label: 'ข้อมูลหน่วยงาน',
    items: [
      { id: 'labs', label: 'บริการตรวจแล็บและราคา', icon: 'flask', href: `${C}/lab-articles`, module: 'labs' },
      { id: 'executives', label: 'ผู้บังคับบัญชาปัจจุบัน', icon: 'people', href: `${C}/executives`, module: 'executives' },
      { id: 'past-executives', label: 'ทำเนียบผู้บังคับบัญชา', icon: 'people', href: `${C}/past-executives`, module: 'executives' },
      { id: 'divisions', label: 'หน่วยงานภายใน', icon: 'building', href: `${C}/divisions`, module: 'divisions' },
      { id: 'about', label: 'เกี่ยวกับเรา', icon: 'info', href: `${G}/about-pages`, module: 'about' },
      { id: 'featured-projects', label: 'โครงการเด่น', icon: 'flask', href: `${C}/projects`, module: 'projects' },
      { id: 'project-books', label: 'เอกสารชั้นหนังสือ (Medical / ISO)', icon: 'info', href: `${C}/project-books`, module: 'projects' },
      { id: 'project-docs', label: 'เอกสารดาวน์โหลด (KM / WHO)', icon: 'info', href: `${C}/project-docs`, module: 'projects' },
      { id: 'achievements', label: 'ผลงานและรางวัล (วิจัย / นวัตกรรม)', icon: 'flask', href: `${C}/achievements`, module: 'projects' },
      { id: 'links', label: 'ลิงก์หน่วยงานที่เกี่ยวข้อง', icon: 'link', href: `${C}/external-links`, module: 'projects' },
    ],
  },
  {
    id: 'site',
    label: 'ตั้งค่าเว็บไซต์',
    items: [
      { id: 'home-settings', label: 'จัดการหน้าแรก', icon: 'settings', href: `${G}/home-settings`, module: 'site_settings' },
      { id: 'site-settings', label: 'หน้าต่างต้อนรับและข้อมูลติดต่อ', icon: 'info', href: `${G}/site-settings`, module: 'site_settings' },
      { id: 'media', label: 'คลังรูปภาพและไฟล์', icon: 'image', href: `${C}/media`, module: 'any' },
    ],
  },
  {
    id: 'system',
    label: 'ผู้ดูแลระบบ',
    items: [
      { id: 'users', label: 'ผู้ใช้งานและสิทธิ์', icon: 'shield', href: `${C}/users`, module: 'users' },
      { id: 'audit', label: 'บันทึกการใช้งาน', icon: 'history', href: `${C}/audit-logs`, module: 'audit' },
    ],
  },
]

export interface QuickTask {
  id: string
  label: string
  hint: string
  href: string
  module: AdminModule
}

export const QUICK_TASKS: QuickTask[] = [
  { id: 'news', label: 'ลงข่าวประชาสัมพันธ์และกิจกรรม', hint: 'ใส่หัวข้อ วันที่จัดกิจกรรม เนื้อหา และอัลบั้มภาพ แล้วกดบันทึก', href: `${C}/news/create`, module: 'projects' },
  { id: 'procurement', label: 'ลงประกาศจัดซื้อจัดจ้าง', hint: 'แนบ PDF เลือกหมวด แล้วตั้งสถานะเป็น “เผยแพร่”', href: `${C}/procurements/create`, module: 'procurement' },
  { id: 'newsletter', label: 'ลงสื่อประชาสัมพันธ์ / จดหมายข่าว', hint: 'ใส่ชื่อฉบับ ปีงบประมาณ แนบไฟล์ PDF แล้วกดบันทึก', href: `${C}/newsletters/create`, module: 'projects' },
  { id: 'calendar', label: 'เพิ่มกิจกรรมในปฏิทิน', hint: 'กิจกรรมของสถาบันหรือวันหยุดราชการ', href: `${C}/calendar-events/create`, module: 'calendar' },
  { id: 'labs', label: 'แก้อัตราค่าบริการตรวจ', hint: 'เลือกบริการที่ต้องการ แล้วแก้ตารางราคาหรือเปิด-ปิดกล่องส่งตัวอย่าง', href: `${C}/lab-articles`, module: 'labs' },
  { id: 'banner', label: 'จัดการหน้าแรก / ภาพสไลด์ / วิดีโอ', hint: 'ลากจัดเรียงส่วนหน้าแรก เปลี่ยนภาพสไลด์ วิดีโอ และภารกิจสถาบัน', href: `${G}/home-settings`, module: 'site_settings' },
]

export interface PageRow {
  page: string
  /** เส้นทางหน้าเว็บสาธารณะ (ไม่รวมภาษา) */
  view: string
  what: string
  editLabel: string
  editHref: string
  module: AdminModule
}

export const PAGE_MAP: { section: string; rows: PageRow[] }[] = [
  {
    section: 'หน้าแรกและท้ายเว็บ',
    rows: [
      { page: 'หน้าแรก', view: '', what: 'จัดเรียงส่วนหน้าแรก ภาพสไลด์ วิดีโอและภารกิจสถาบัน', editLabel: 'จัดการหน้าแรก', editHref: `${G}/home-settings`, module: 'site_settings' },
      { page: 'หน้าต่างต้อนรับวันสำคัญ', view: '', what: 'หน้าต่างถวายพระพร / ประกาศวันสำคัญ / โหมดไว้อาลัย', editLabel: 'หน้าต่างต้อนรับ', editHref: `${G}/site-settings`, module: 'site_settings' },
      { page: 'ติดต่อเรา และท้ายเว็บ', view: '/contact', what: 'ที่อยู่ โทรศัพท์ โทรสาร แผนที่ เวลาทำการ', editLabel: 'ข้อมูลติดต่อ', editHref: `${G}/site-settings`, module: 'site_settings' },
      { page: 'หน่วยงานที่เกี่ยวข้อง (ท้ายเว็บ)', view: '', what: 'ชื่อและลิงก์ของหน่วยงานภายนอก', editLabel: 'ลิงก์ภายนอก', editHref: `${C}/external-links`, module: 'projects' },
    ],
  },
  {
    section: 'ข่าวและเอกสาร',
    rows: [
      { page: 'ข่าวประชาสัมพันธ์และกิจกรรม', view: '/news', what: 'หัวข้อข่าว รูปปก เนื้อหา วันที่จัดกิจกรรม/เผยแพร่', editLabel: 'แก้ข่าว', editHref: `${C}/news`, module: 'projects' },
      { page: 'โครงการเด่น', view: '/projects', what: 'โครงการวิจัยและโครงการเด่นของสถาบัน (แสดงบนหน้าแรก)', editLabel: 'แก้โครงการเด่น', editHref: `${C}/projects`, module: 'projects' },
      { page: 'รายงานประจำปี', view: '/reports', what: 'รายงานประจำปี (PDF)', editLabel: 'แก้รายงาน', editHref: `${C}/projects-and-reports?where[itemType][equals]=annual_report`, module: 'projects' },
      { page: 'ประกาศจัดซื้อจัดจ้าง', view: '/procurement', what: 'ประกาศจัดซื้อจัดจ้าง ไฟล์ PDF ปีงบประมาณ สถานะเผยแพร่', editLabel: 'แก้ประกาศ', editHref: `${C}/procurements`, module: 'procurement' },
      { page: 'สื่อประชาสัมพันธ์ / จดหมายข่าว', view: '/newsletter', what: 'จดหมายข่าวและสารประชาสัมพันธ์ (PDF ไร้โฆษณา)', editLabel: 'แก้จดหมายข่าว', editHref: `${C}/newsletters`, module: 'projects' },
      { page: 'ปฏิทินกิจกรรม', view: '/calendar', what: 'กิจกรรมของสถาบันและวันหยุดราชการ', editLabel: 'แก้ปฏิทิน', editHref: `${C}/calendar-events`, module: 'calendar' },
    ],
  },
  {
    section: 'บริการตรวจทางห้องปฏิบัติการ',
    rows: [
      { page: 'บริการตรวจ 5 หมวด', view: '/labs/infectious', what: 'รายละเอียดการรับตรวจ ตารางราคา เอกสารแนบ กล่องส่งตัวอย่าง', editLabel: 'แก้บริการ', editHref: `${C}/lab-articles`, module: 'labs' },
    ],
  },
  {
    section: 'เกี่ยวกับสถาบัน',
    rows: [
      { page: 'เกี่ยวกับเรา (4 หน้า)', view: '/about/history', what: 'ประวัติ โครงสร้างองค์กร วิสัยทัศน์ วัฒนธรรมองค์กร', editLabel: 'แก้ข้อมูล', editHref: `${G}/about-pages`, module: 'about' },
      { page: 'ผู้บังคับบัญชาปัจจุบัน', view: '/executives/current', what: 'รูป ชื่อ และตำแหน่งผู้บังคับบัญชาปัจจุบัน', editLabel: 'แก้รายชื่อ', editHref: `${C}/executives`, module: 'executives' },
  { page: 'ทำเนียบผู้บังคับบัญชา', view: '/executives/directory', what: 'ทำเนียบผู้บังคับบัญชาตั้งแต่อดีตถึงปัจจุบัน', editLabel: 'แก้ทำเนียบ', editHref: `${C}/past-executives`, module: 'executives' },
      { page: 'หน่วยงานภายใน', view: '/divisions/research', what: 'ภารกิจ ผังผู้บริหาร แผนกย่อย และเอกสาร (เพิ่ม/ลบกองได้อิสระ)', editLabel: 'แก้หน่วยงาน', editHref: `${C}/divisions`, module: 'divisions' },
    ],
  },
]

type UserLike = { role?: string | null; permissions?: string[] | null } | null | undefined

export const isAdminUser = (user: UserLike) => user?.role === 'super_admin' || user?.role === 'admin'

/** เจ้าหน้าที่คนนี้มีสิทธิ์ในเมนูนี้หรือไม่ (ตรงกับกติกาใน lib/rbac.ts) */
export function userCan(user: UserLike, module: AdminModule): boolean {
  if (!user) return false
  if (module === 'any') return true
  if (isAdminUser(user)) return true
  if (module === 'users') return false
  return Array.isArray(user.permissions) && user.permissions.includes(module)
}

export const ROLE_LABELS: Record<string, string> = {
  super_admin: 'ผู้ดูแลสูงสุด',
  admin: 'ผู้ดูแลระบบ',
  approver: 'ผู้อนุมัติ',
  staff: 'เจ้าหน้าที่',
}