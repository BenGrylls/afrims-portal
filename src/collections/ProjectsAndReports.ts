import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const ProjectsAndReports: CollectionConfig = {
  slug: 'projects-and-reports',
  admin: {
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('projects'),
    update: hasModulePermission('projects'),
    delete: hasModulePermission('projects'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('ProjectsAndReports')],
    afterDelete: [createAuditAfterDelete('ProjectsAndReports')],
  },
  fields: [
    {
      name: 'itemType',
      label: 'ประเภทข้อมูล',
      type: 'select',
      required: true,
      defaultValue: 'project',
      options: [
        { label: 'โครงการเด่น (Our Projects)', value: 'project' },
        { label: 'รายงานประจำปี (Annual Report)', value: 'annual_report' },
        { label: 'ข่าวประชาสัมพันธ์และกิจกรรม (แสดงที่ /news — ใส่รูปปกในช่อง “สื่อประกอบ”)', value: 'news' },
      ],
    },
    {
      name: 'publishedDate',
      label: 'วันที่เผยแพร่ (ใช้เรียงลำดับและแสดงบนข่าว — ถ้าเว้นว่างจะใช้วันที่สร้างรายการ)',
      type: 'date',
    },
    { name: 'tag', label: 'ป้ายกำกับ / ปี พ.ศ. (เช่น RESEARCH หรือ 2568)', type: 'text', required: true },
    { name: 'title', label: 'ชื่อโครงการ / ชื่อรายงาน / หัวข้อข่าว', type: 'text', localized: true, required: true },
    { name: 'summary', label: 'คำอธิบายย่อ (แสดงบนการ์ดหน้าแรก)', type: 'textarea', localized: true, required: true },
    { name: 'content', label: 'เนื้อหาบทความฉบับเต็ม', type: 'richText', localized: true },
    { name: 'externalUrl', label: 'ลิงก์ไปยังระบบงาน/เว็บไซต์ภายนอก (ถ้ามี)', type: 'text' },
    mediaEmbedGroup,
    {
      name: 'pdfDocument',
      label: 'แนบไฟล์ PDF รายงานประจำปี / เอกสารโครงการ (แสดงเป็นรูปภาพทีละหน้า + ดาวน์โหลดได้)',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true } },
  ],
}
