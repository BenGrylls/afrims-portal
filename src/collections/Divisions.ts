import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

export const Divisions: CollectionConfig = {
  slug: 'divisions',
  labels: { singular: 'หน่วยงาน', plural: 'หน่วยงานภายใน' },
  admin: {
    description: 'แสดงที่หน้า กองอำนวยการ กองวิจัย กองวิเคราะห์ และหน่วยงานอื่น ๆ',
    defaultColumns: ['orderNumber', 'title', 'slug', 'updatedAt'],
    listSearchableFields: ['title'],
    useAsTitle: 'title',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('divisions'),
    update: hasModulePermission('divisions'),
    delete: hasModulePermission('divisions'),
  },
  hooks: {
    afterChange: [createAuditAfterChange('Divisions')],
    afterDelete: [createAuditAfterDelete('Divisions')],
  },
  fields: [
    {
      name: 'slug',
      label: 'รหัส URL หน่วยงาน (ภาษาอังกฤษ เช่น admin, research, analysis, others หรือเพิ่มใหม่ได้)',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'ใช้เป็นชื่อลิงก์ เช่น /divisions/admin (สามารถเพิ่มหน่วยงานใหม่ หรือแก้ไข/ลบได้อิสระ)',
      },
    },
    {
      name: 'orderNumber',
      label: 'ลำดับการแสดงผลในเมนู',
      type: 'number',
      defaultValue: 10,
      admin: {
        description: 'ตัวเลขน้อยจะขึ้นก่อน (เช่น 1 = กองอำนวยการ, 2 = กองวิจัย, 3 = กองวิเคราะห์, 4 = หน่วยงานอื่น ๆ)',
      },
    },
    { name: 'title', label: 'ชื่อหน่วยงาน', type: 'text', localized: true, required: true },
    { name: 'summary', label: 'ภารกิจและหน้าที่หลักของกอง', type: 'textarea', localized: true },
    { name: 'overview', label: 'รายละเอียดเพิ่มเติม (Rich Text)', type: 'richText', localized: true },
    {
      name: 'subUnits',
      label: 'แผนก / หน่วยงานย่อยในสังกัด',
      type: 'array',
      fields: [
        { name: 'unitName', label: 'ชื่อแผนก / หน่วยย่อย', type: 'text', localized: true, required: true },
        { name: 'description', label: 'ขอบเขตงานและภารกิจ', type: 'textarea', localized: true },
        { name: 'externalUrl', label: 'ลิงก์ภายนอก (ถ้ามี)', type: 'text' },
      ],
    },
    {
      name: 'leaders',
      label: 'ผู้บริหารและหัวหน้าแผนกในหน่วยงาน (ปรับเปลี่ยนรูป/ชื่อ/ตำแหน่งได้)',
      type: 'array',
      admin: {
        description: 'กรอกรายชื่อเพื่อแสดงเป็นผังการ์ดอัตโนมัติ (หากเว้นว่าง ระบบจะแสดงรูปผังโครงสร้างแบบเดิมจากด้านล่างแทน)',
      },
      fields: [
        { name: 'photo', label: 'รูปถ่าย', type: 'upload', relationTo: 'media' },
        { name: 'fullName', label: 'ยศ ชื่อ-สกุล', type: 'text', localized: true, required: true },
        { name: 'position', label: 'ตำแหน่ง', type: 'text', localized: true, required: true },
        {
          name: 'level',
          label: 'ระดับในผังโครงสร้าง',
          type: 'select',
          defaultValue: 'head',
          options: [
            { label: '1. ผู้อำนวยการกอง / หัวหน้าหน่วยงาน (แถวบนสุด)', value: 'chief' },
            { label: '2. รองผู้อำนวยการกอง / ผู้ช่วย (แถวรอง)', value: 'deputy' },
            { label: '3. หัวหน้าแผนก / คณะทำงาน (กริดด้านล่าง)', value: 'head' },
          ],
        },
      ],
    },
    mediaEmbedGroup,
    { name: 'pdfDocument', label: 'เอกสารแนะนำหน่วยงาน (PDF)', type: 'upload', relationTo: 'media' },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}