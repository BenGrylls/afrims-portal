import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'ไฟล์', plural: 'คลังรูปภาพและไฟล์' },
  admin: {
    description: 'รูปภาพ วิดีโอ และ PDF ที่อัปโหลดไว้ เลือกนำไปใช้ซ้ำได้ในทุกหน้าของเว็บไซต์',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
    listSearchableFields: ['filename', 'alt'],
    group: 'คลังสื่อและไฟล์เอกสาร',
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => user?.role === 'super_admin' || user?.role === 'admin',
    delete: ({ req: { user } }) => user?.role === 'super_admin' || user?.role === 'admin',
  },
  upload: {
    // อนุญาตเฉพาะรูปภาพ, วิดีโอ .mp4, เสียง .wav และเอกสาร .pdf เท่านั้น (ป้องกัน Web Shell)
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'audio/wav',
      'audio/x-wav',
      'application/pdf',
    ],
  },
  fields: [
    { name: 'alt', label: 'คำอธิบายไฟล์/รูปภาพ (สำหรับ Accessibility)', type: 'text', required: true },
  ],
}