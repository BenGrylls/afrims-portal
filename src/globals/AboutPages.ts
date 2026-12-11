import type { GlobalConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { contentBlocksField } from '../fields/contentBlocks'
import type { Field } from 'payload'

/** ครอบฟิลด์รูปแบบเดิมไว้ในส่วนพับได้ (ไม่เปลี่ยนตำแหน่งเก็บข้อมูล) และวางบล็อกใหม่ไว้ด้านบน */
const withBlocks = (legacy: Field[]): Field[] => [
  contentBlocksField,
  { type: 'collapsible', label: 'ข้อมูลรูปแบบเดิม (ใช้เมื่อยังไม่มีบล็อกด้านบน)', admin: { initCollapsed: true }, fields: legacy },
]

export const AboutPages: GlobalConfig = {
  slug: 'about-pages',
  label: 'ข้อมูลเกี่ยวกับเรา (4 หมวดย่อย)',
  access: {
    read: () => true,
    update: hasModulePermission('about'),
  },
  fields: [
    {
      name: 'history',
      label: '1. ประวัติความเป็นมา',
      type: 'group',
      fields: withBlocks([
        { name: 'summary', label: 'บทนำประวัติสถาบัน', type: 'textarea', localized: true },
        {
          name: 'timeline',
          label: 'เส้นเวลาเหตุการณ์สำคัญ (Timeline)',
          type: 'array',
          fields: [
            { name: 'yearTitle', label: 'ปี พ.ศ. / ช่วงเวลา', type: 'text', localized: true, required: true },
            { name: 'detail', label: 'รายละเอียดเหตุการณ์', type: 'textarea', localized: true, required: true },
          ],
        },
        { name: 'content', label: 'เนื้อหาเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
        mediaEmbedGroup,
      ]),
    },
    {
      name: 'structure',
      label: '2. โครงสร้างองค์กร',
      type: 'group',
      fields: withBlocks([
        { name: 'description', label: 'คำอธิบายโครงสร้างองค์กร', type: 'textarea', localized: true },
        mediaEmbedGroup,
        { name: 'pdfDocument', label: 'ไฟล์ผังโครงสร้างองค์กร (PDF)', type: 'upload', relationTo: 'media' },
      ]),
    },
    {
      name: 'visionMission',
      label: '3. วิสัยทัศน์ พันธกิจ ยุทธศาสตร์',
      type: 'group',
      fields: withBlocks([
        { name: 'vision', label: 'วิสัยทัศน์ (Vision)', type: 'textarea', localized: true },
        {
          name: 'missions',
          label: 'รายการพันธกิจ / ยุทธศาสตร์',
          type: 'array',
          fields: [
            { name: 'itemText', label: 'ข้อความพันธกิจหรือยุทธศาสตร์', type: 'textarea', localized: true, required: true },
          ],
        },
        { name: 'missionAndStrategy', label: 'รายละเอียดเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
      ]),
    },
    {
      name: 'cultureMotto',
      label: '4. วัฒนธรรมองค์กร และคำขวัญ',
      type: 'group',
      fields: withBlocks([
        { name: 'motto', label: 'คำขวัญ / หัวข้อวัฒนธรรมองค์กร', type: 'text', localized: true },
        { name: 'detailText', label: 'คำอธิบายวัฒนธรรมองค์กร', type: 'textarea', localized: true },
        { name: 'description', label: 'เนื้อหาเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
        mediaEmbedGroup,
      ]),
    },
  ],
}