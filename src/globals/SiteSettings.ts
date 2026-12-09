import type { GlobalConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'ตั้งค่าหน้าแรก แบนเนอร์ และข้อมูลติดต่อเรา',
  access: {
    read: () => true,
    update: hasModulePermission('site_settings'),
  },
  fields: [
    {
      name: 'announcementBanner',
      label: 'แถบประกาศด้านบนสุด (ตั้งเวลาเปิด-ปิดอัตโนมัติได้)',
      type: 'group',
      fields: [
        { name: 'enabled', label: 'เปิดแสดงแถบประกาศ', type: 'checkbox', defaultValue: true },
        { name: 'message', label: 'ข้อความประกาศ', type: 'text', localized: true },
        { name: 'externalUrl', label: 'ลิงก์อ่านต่อ (ถ้ามี)', type: 'text' },
      ],
    },
    {
      name: 'hero',
      label: 'ส่วนหัวหน้าแรก (Hero Section)',
      type: 'group',
      fields: [
        { name: 'eyebrow', label: 'ข้อความป้ายด้านบน', type: 'text', localized: true },
        { name: 'headline', label: 'หัวข้อวิสัยทัศน์หลัก', type: 'text', localized: true, required: true },
        { name: 'subheadline', label: 'คำอธิบายย่อย', type: 'textarea', localized: true },
        mediaEmbedGroup,
      ],
    },
    {
      name: 'contactInfo',
      label: 'ข้อมูลติดต่อเราและ Footer',
      type: 'group',
      fields: [
        { name: 'address', label: 'สถานที่ติดต่อ', type: 'textarea', localized: true, required: true },
        { name: 'phone', label: 'โทรศัพท์ / โทรสาร', type: 'text', required: true },
        { name: 'email', label: 'อีเมลสารบรรณ', type: 'email', required: true },
        { name: 'officeHours', label: 'เวลาทำการ', type: 'text', localized: true },
      ],
    },
  ],
}
