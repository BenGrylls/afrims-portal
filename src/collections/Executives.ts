import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'

const ROLE_TITLES: Record<'director' | 'deputy', { th: string; en: string }> = {
  director: {
    th: 'ผู้อำนวยการ สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร',
    en: 'Director, Armed Forces Research Institute of Medical Sciences',
  },
  deputy: {
    th: 'รองผู้อำนวยการ สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร',
    en: 'Deputy Director, Armed Forces Research Institute of Medical Sciences',
  },
}

export const Executives: CollectionConfig = {
  slug: 'executives',
  defaultSort: 'orderNumber',
  labels: { singular: 'ผู้บังคับบัญชาปัจจุบัน', plural: 'ผู้บังคับบัญชาปัจจุบัน' },
  admin: {
    description: 'รายชื่อผู้บังคับบัญชาปัจจุบัน (ระบบจัดลำดับการแสดงผลตามตำแหน่งให้อัตโนมัติ)',
    defaultColumns: ['fullName', 'position', 'orderNumber'],
    listSearchableFields: ['fullName', 'position'],
    useAsTitle: 'fullName',
    group: 'เนื้อหาเว็บไซต์หลัก',
  },
  access: {
    read: () => true,
    create: hasModulePermission('executives'),
    update: hasModulePermission('executives'),
    delete: hasModulePermission('executives'),
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req, context }) => {
        if (!data || context?.skipExecSync) return data
        const rawRole = data.positionRole ?? originalDoc?.positionRole ?? 'director'
        const role: 'director' | 'deputy' | 'other' =
          rawRole === 'deputy' || rawRole === 'other' ? rawRole : 'director'
        const subOrder = Math.max(1, Number(data.sameRoleOrder ?? originalDoc?.sameRoleOrder ?? 1))

        data.positionRole = role
        if (role === 'director') {
          data.orderNumber = 1
          data.sameRoleOrder = '1'
        } else if (role === 'deputy') {
          data.sameRoleOrder = String(subOrder)
          data.orderNumber = 1 + subOrder
        } else {
          data.sameRoleOrder = String(subOrder)
          data.orderNumber = 10 + subOrder
        }

        if (role === 'director' || role === 'deputy') {
          const lang = req.locale === 'en' ? 'en' : 'th'
          data.position = ROLE_TITLES[role][lang]
        }

        return data
      },
    ],
    afterChange: [
      createAuditAfterChange('Executives'),
      async ({ doc, req, context }) => {
        if (context?.skipExecSync) return doc
        const role = (doc as any)?.positionRole
        if (role !== 'director' && role !== 'deputy') return doc
        const targetLocale = req.locale === 'en' ? 'th' : 'en'
        try {
          await req.payload.update({
            collection: 'executives',
            id: doc.id,
            locale: targetLocale,
            data: { position: ROLE_TITLES[role as 'director' | 'deputy'][targetLocale] } as any,
            req,
            context: { skipExecSync: true },
          })
        } catch (err) {
          console.warn('[Executives sync title] skipped:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('Executives')],
  },
  fields: [
    {
      name: 'recordType',
      label: 'ประเภทข้อมูลผู้บริหาร',
      type: 'select',
      defaultValue: 'current',
      admin: { hidden: true },
      options: [
        { label: '1. ผู้บังคับบัญชาปัจจุบัน', value: 'current' },
        { label: '2. ทำเนียบผู้บังคับบัญชา (อดีต - ปัจจุบัน)', value: 'directory' },
      ],
    },
    {
      name: 'orderNumber',
      label: 'ลำดับการจัดเรียง',
      type: 'number',
      defaultValue: 1,
      admin: { hidden: true },
    },
    { name: 'fullName', label: 'ยศ – ชื่อ – สกุล', type: 'text', localized: true, required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'positionRole',
          label: 'ตำแหน่ง',
          type: 'select',
          required: true,
          defaultValue: 'director',
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'ระบบจะจัดลำดับแสดงผลบนหน้าเว็บตามตำแหน่งที่เลือกให้อัตโนมัติ',
          },
          options: [
            { label: '1. ผู้อำนวยการ สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร', value: 'director' },
            { label: '2. รองผู้อำนวยการ สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร', value: 'deputy' },
            { label: '3. ตำแหน่งอื่น ๆ (พิมพ์ระบุเอง)', value: 'other' },
          ],
        },
        {
          name: 'sameRoleOrder',
          label: 'ลำดับในตำแหน่งเดียวกัน',
          type: 'select',
          defaultValue: '1',
          admin: {
            style: { flex: '0 0 240px' },
            condition: (data) => data?.positionRole !== 'director',
            description: 'เลือกเมื่อมีผู้ดำรงตำแหน่งเดียวกันหลายคน',
          },
          options: [
            { label: 'คนที่ 1 (แสดงฝั่งซ้าย)', value: '1' },
            { label: 'คนที่ 2 (แสดงฝั่งขวา)', value: '2' },
            { label: 'คนที่ 3', value: '3' },
            { label: 'คนที่ 4', value: '4' },
          ],
        },
      ],
    },
    {
      name: 'position',
      label: 'ระบุชื่อตำแหน่ง',
      type: 'text',
      localized: true,
      admin: {
        condition: (data) => data?.positionRole === 'other',
        description: 'พิมพ์ชื่อตำแหน่งที่ต้องการแสดงบนหน้าเว็บ',
      },
      validate: (value: any, { siblingData }: any) => {
        if (siblingData?.positionRole === 'other' && (!value || !String(value).trim())) {
          return 'กรุณาระบุชื่อตำแหน่ง'
        }
        return true
      },
    },
    { name: 'termPeriod', label: 'วาระการดำรงตำแหน่ง', type: 'text', localized: true, admin: { hidden: true } },
    {
      name: 'mediaAttachment',
      label: 'รูปภาพผู้บังคับบัญชา',
      type: 'group',
      fields: [
        {
          name: 'uploadedMedia',
          label: 'อัปโหลดรูปภาพ (JPG, PNG, WebP)',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image/' } },
          admin: {
            description: 'แนะนำภาพแนวตั้ง สัดส่วน 3:4 หรือ 4:5 (ระบบย่อขนาดเป็น WebP อัตโนมัติ)',
          },
        },
        {
          name: 'externalVideoUrl',
          type: 'text',
          admin: { hidden: true },
        },
      ],
    },
  ],
}