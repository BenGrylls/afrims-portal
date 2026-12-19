import type { CollectionConfig } from 'payload'
import sharp from 'sharp'

const MAX_IMAGE_BYTES = 300 * 1024 // 300 KB
const OPTIMIZABLE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp'])

async function optimizeImageIfNeeded(file: {
  data: Buffer
  mimetype: string
  name: string
  size: number
}) {
  if (!OPTIMIZABLE_MIMES.has(file.mimetype)) return
  if (file.data.length <= MAX_IMAGE_BYTES) return

  const meta = await sharp(file.data).rotate().metadata()
  const widths = [1600, 1280, 1024, 800, 640]
  const qualities = [82, 72, 62, 50, 40]

  let best: Buffer = file.data

  for (const targetW of widths) {
    const width = meta.width ? Math.min(meta.width, targetW) : targetW
    for (const quality of qualities) {
      const buf = await sharp(file.data)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toBuffer()

      if (buf.length < best.length) best = buf
      if (buf.length <= MAX_IMAGE_BYTES) {
        best = buf
        break
      }
    }
    if (best.length <= MAX_IMAGE_BYTES) break
  }

  if (best.length < file.data.length) {
    file.data = best
    file.size = best.length
    file.mimetype = 'image/webp'
    file.name = `${file.name.replace(/\.[^.]+$/, '')}.webp`
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'ไฟล์', plural: 'คลังรูปภาพและไฟล์' },
  admin: {
    description: 'รูปภาพ วิดีโอ และ PDF ที่อัปโหลดไว้ (รูปภาพที่เกิน 300 KB ระบบจะย่อและแปลงเป็น .webp ไม่เกิน 300 KB ให้อัตโนมัติ)',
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
  hooks: {
    beforeOperation: [
      async ({ args, operation }) => {
        if (operation !== 'create' && operation !== 'update') return args
        const file = (args as any)?.req?.file
        if (!file || !Buffer.isBuffer(file.data)) return args
        try {
          await optimizeImageIfNeeded(file)
        } catch (err) {
          console.error('[Media] Image optimization failed, keeping original file:', err)
        }
        return args
      },
    ],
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