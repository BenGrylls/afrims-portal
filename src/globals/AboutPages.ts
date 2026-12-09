import type { GlobalConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'

export const AboutPages: GlobalConfig = {
  slug: 'about-pages',
  label: 'จัดการหน้าเกี่ยวกับเรา (ครบ 4 หน้าย่อย)',
  access: {
    read: () => true,
    update: hasModulePermission('about'),
  },
  fields: [
    {
      name: 'history',
      label: '1. ประวัติความเป็นมา',
      type: 'group',
      fields: [
        { name: 'content', type: 'richText', localized: true },
        mediaEmbedGroup,
      ],
    },
    {
      name: 'structure',
      label: '2. โครงสร้างองค์กร',
      type: 'group',
      fields: [
        { name: 'description', type: 'textarea', localized: true },
        mediaEmbedGroup,
        { name: 'orgChartPdf', label: 'แนบผังโครงสร้าง PDF (แสดงเป็นภาพ)', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'visionMission',
      label: '3. วิสัยทัศน์ พันธกิจ ยุทธศาสตร์',
      type: 'group',
      fields: [
        { name: 'vision', label: 'วิสัยทัศน์', type: 'text', localized: true },
        { name: 'missions', label: 'พันธกิจ', type: 'richText', localized: true },
        { name: 'strategyPdf', label: 'แนบเอกสารยุทธศาสตร์ PDF', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'cultureMotto',
      label: '4. วัฒนธรรมองค์กร คำขวัญ',
      type: 'group',
      fields: [
        { name: 'motto', label: 'คำขวัญสถาบัน', type: 'text', localized: true },
        { name: 'description', type: 'richText', localized: true },
        mediaEmbedGroup,
      ],
    },
  ],
}
