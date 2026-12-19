import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const ProjectsAndReports: CollectionConfig = {
  slug: 'projects-and-reports',
  labels: { singular: 'รายงานหรือโครงการ', plural: 'รายงานประจำปี และโครงการเด่น' },
  admin: {
    description: 'รายงานประจำปี และโครงการเด่นของสถาบัน (ส่วนข่าวประชาสัมพันธ์แยกไปที่เมนู ข่าวประชาสัมพันธ์และกิจกรรม แล้ว)',
    defaultColumns: ['title', 'itemType', 'tag', 'publishedDate', 'updatedAt'],
    listSearchableFields: ['title', 'tag'],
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
      name: 'itemTypePrefill',
      type: 'ui',
      admin: { components: { Field: '/components/admin/PrefillItemType#PrefillItemType' } },
    },
    {
      name: 'itemType',
      label: 'ประเภทข้อมูล',
      type: 'select',
      required: true,
      defaultValue: 'project',
      admin: {
        description: 'เลือกให้ตรงกับที่จะลง — ข่าว: แสดงที่หน้า “ข่าวประชาสัมพันธ์” | รายงานประจำปี และ โครงการเด่น: แสดงที่หน้า “รายงานและโครงการ”',
      },
      options: [
        { label: 'โครงการเด่น', value: 'project' },
        { label: 'รายงานประจำปี', value: 'annual_report' },
        { label: 'ข่าวประชาสัมพันธ์และกิจกรรม', value: 'news' },
      ],
    },
    {
      name: 'publishedDate',
      label: 'วันที่เผยแพร่ (ใช้เรียงลำดับและแสดงบนข่าว — ถ้าเว้นว่างจะใช้วันที่สร้างรายการ)',
      type: 'date',
    },
    {
      name: 'eventDate',
      label: 'วันที่จัดกิจกรรม (ถ้ากรอก ข่าวนี้จะขึ้นในหน้าปฏิทินอัตโนมัติ โดยไม่ต้องไปสร้างในปฏิทิน)',
      type: 'date',
      admin: { condition: (data) => data?.itemType === 'news', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
    },
    {
      name: 'eventEndDate',
      label: 'ถึงวันที่ (ถ้ากิจกรรมมีหลายวัน — เว้นว่างได้ถ้าจัดวันเดียว)',
      type: 'date',
      admin: { condition: (data) => data?.itemType === 'news', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
      validate: (val: unknown, { siblingData }: { siblingData?: any }) => {
        if (!val || !siblingData?.eventDate) return true
        return new Date(val as string) >= new Date(siblingData.eventDate) || 'วันสิ้นสุดต้องไม่ก่อนวันที่จัดกิจกรรม'
      },
    },
    { name: 'tag', label: 'ป้ายกำกับ / ปี พ.ศ. (เช่น RESEARCH หรือ 2568)', type: 'text', required: true },
    { name: 'title', label: 'ชื่อโครงการ / ชื่อรายงาน / หัวข้อข่าว', type: 'text', localized: true, required: true },
    { name: 'summary', label: 'คำอธิบายย่อ (แสดงบนการ์ดหน้าแรก)', type: 'textarea', localized: true, required: true },
    { name: 'content', label: 'เนื้อหาบทความฉบับเต็ม', type: 'richText', localized: true },
    { name: 'externalUrl', label: 'ลิงก์ไปยังระบบงาน/เว็บไซต์ภายนอก (ถ้ามี)', type: 'text' },
    mediaEmbedGroup,
    {
      name: 'album',
      label: 'อัลบั้มภาพกิจกรรม (เลือกได้หลายรูปพร้อมกัน — ลากสลับลำดับได้)',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: { condition: (data) => data?.itemType === 'news' },
    },
    {
      name: 'pdfDocument',
      label: 'แนบไฟล์ PDF รายงานประจำปี / เอกสารโครงการ (แสดงเป็นรูปภาพทีละหน้า + ดาวน์โหลดได้)',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}
