import type { CollectionConfig } from 'payload'
import { hasModulePermission } from '../lib/rbac'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'
import { createAuditAfterChange, createAuditAfterDelete } from '../lib/auditHook'
import { translateThToEn } from '../lib/autoTranslate'

function toCleanSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export const Divisions: CollectionConfig = {
  slug: 'divisions',
  defaultSort: 'orderNumber',
  labels: { singular: 'หน่วยงาน', plural: 'หน่วยงานภายใน' },
  admin: {
    description: 'แสดงที่หน้าหน่วยงานภายใน (ระบบรันลำดับเมนูและแปลชื่อภาษาอังกฤษให้อัตโนมัติหากเว้นว่าง)',
    defaultColumns: ['title', 'orderNumber', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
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
    beforeValidate: [
      async ({ data, originalDoc, operation, req }) => {
        if (!data) return data

        // 1. รันลำดับในเมนูต่อท้ายเลขสูงสุดอัตโนมัติเมื่อสร้างใหม่และเว้นว่าง
        if (operation === 'create' && (data.orderNumber === undefined || data.orderNumber === null || data.orderNumber === '')) {
          try {
            const latest = await req.payload.find({
              collection: 'divisions',
              sort: '-orderNumber',
              limit: 1,
              depth: 0,
            })
            const maxOrder = Number((latest.docs[0] as any)?.orderNumber ?? 0)
            data.orderNumber = Number.isFinite(maxOrder) ? maxOrder + 1 : 1
          } catch {
            data.orderNumber = 1
          }
        }

        // 2. คงรหัส URL เดิมไว้เสมอเมื่อแก้ไข เพื่อไม่ให้ลิงก์เก่าเสีย
        if (originalDoc?.slug) {
          data.slug = originalDoc.slug
          return data
        }

        // 3. สร้างรหัส URL อัตโนมัติสำหรับหน่วยงานใหม่
        if (!data.slug || !String(data.slug).trim()) {
          const titleStr = typeof data.title === 'string' ? data.title : ''
          let candidate = toCleanSlug(titleStr)
          if (!candidate) {
            candidate = `unit-${Date.now().toString(36)}`
          }
          try {
            const existing = await req.payload.find({
              collection: 'divisions',
              where: { slug: { equals: candidate } },
              limit: 1,
              depth: 0,
            })
            if (existing.docs.length > 0) {
              candidate = `${candidate}-${Date.now().toString(36).slice(-4)}`
            }
          } catch {
            // fallback
          }
          data.slug = candidate
        } else {
          data.slug = toCleanSlug(String(data.slug)) || `unit-${Date.now().toString(36)}`
        }
        return data
      },
    ],
    afterChange: [
      createAuditAfterChange('Divisions'),
            async ({ doc, req, context }) => {
        if (context?.skipAutoTranslate) return doc
        if (req.locale && req.locale !== 'th') return doc
        try {
          const allDoc: any = await req.payload.findByID({
            collection: 'divisions',
            id: doc.id,
            locale: 'all',
            depth: 0,
            req,
          })
          const thTitle = typeof allDoc?.title?.th === 'string' ? allDoc.title.th.trim() : ''
          const enTitle = typeof allDoc?.title?.en === 'string' ? allDoc.title.en.trim() : ''
          const thSummary = typeof allDoc?.summary?.th === 'string' ? allDoc.summary.th.trim() : ''
          const enSummary = typeof allDoc?.summary?.en === 'string' ? allDoc.summary.en.trim() : ''

          const patch: Record<string, string> = {}
          if (!enTitle && thTitle) {
            const trTitle = await translateThToEn(thTitle)
            if (trTitle) patch.title = trTitle
          }
          if (!enSummary && thSummary) {
            const trSummary = await translateThToEn(thSummary)
            if (trSummary) patch.summary = trSummary
          }

          if (Object.keys(patch).length > 0) {
            await req.payload.update({
              collection: 'divisions',
              id: doc.id,
              locale: 'en',
              data: patch as any,
              req,
              context: { skipAutoTranslate: true },
            })
          }
        } catch (err) {
          console.warn('[Divisions autoTranslate] skipped:', err)
        }
        return doc
      },
    ],
    afterDelete: [createAuditAfterDelete('Divisions')],
  },
  fields: [
    {
      name: 'slug',
      label: 'รหัส URL หน่วยงาน (สร้างอัตโนมัติ)',
      type: 'text',
      unique: true,
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'ชื่อหน่วยงาน',
          type: 'text',
          localized: true,
          required: true,
          admin: {
            style: { flex: '1 1 0', minWidth: 0 },
            description: 'ระบบจะแปลเก็บลงช่องภาษาอังกฤษให้อัตโนมัติ (สามารถสลับไปโหมด English เพื่อแก้ไขเองได้ภายหลัง)',
          },
        },
        {
          name: 'orderNumber',
          label: 'ลำดับในเมนู',
          type: 'number',
          admin: {
            style: { flex: '0 0 180px' },
            description: 'เว้นว่างเพื่อให้รันต่อท้ายอัตโนมัติ',
          },
        },
      ],
    },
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
        {
          name: 'photo',
          label: 'รูปถ่าย',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image/' } },
        },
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
    {
      name: 'pdfDocument',
      label: 'เอกสารแนะนำหน่วยงาน (PDF)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { equals: 'application/pdf' } },
    },
    { name: 'renderedPdfPageUrls', type: 'json', admin: { readOnly: true, hidden: true } },
  ],
}