import type { Block, Field } from 'payload'
import { mediaEmbedGroup } from './mediaEmbedField'

const imageUpload = (name: string, label: string, required = true): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  required,
  filterOptions: { mimeType: { contains: 'image/' } },
})

/** บล็อกเนื้อหาที่ลากสลับลำดับได้ — ใช้ร่วมกันทุกหน้า "เกี่ยวกับเรา" */
export const contentBlocks: Block[] = [
  {
    slug: 'text',
    labels: { singular: 'ข้อความ', plural: 'ข้อความ' },
    fields: [{ name: 'content', label: 'ข้อความ (ใส่หัวข้อ รายการ ลิงก์ ตัวหนา ได้)', type: 'richText' }],
  },
  {
    slug: 'image',
    labels: { singular: 'รูปภาพเดี่ยว', plural: 'รูปภาพเดี่ยว' },
    fields: [
      imageUpload('image', 'รูปภาพ'),
      { name: 'caption', label: 'คำบรรยายใต้ภาพ (ไม่บังคับ)', type: 'text' },
      {
        name: 'size',
        label: 'ขนาดการแสดงผล',
        type: 'select',
        defaultValue: 'full',
        options: [
          { label: 'เต็มความกว้าง', value: 'full' },
          { label: 'กลาง', value: 'medium' },
          { label: 'เล็ก', value: 'small' },
        ],
      },
    ],
  },
  {
    slug: 'gallery',
    labels: { singular: 'แกลเลอรีรูปภาพ (หลายรูป)', plural: 'แกลเลอรีรูปภาพ (หลายรูป)' },
    fields: [
      {
        name: 'columns',
        label: 'จำนวนคอลัมน์บนจอใหญ่',
        type: 'select',
        defaultValue: '2',
        options: [
          { label: '2 คอลัมน์', value: '2' },
          { label: '3 คอลัมน์', value: '3' },
          { label: '4 คอลัมน์', value: '4' },
        ],
      },
      {
        name: 'images',
        label: 'รูปภาพ (ลากเพื่อสลับลำดับรูปได้)',
        type: 'array',
        minRows: 1,
        fields: [
          imageUpload('image', 'รูปภาพ'),
          { name: 'caption', label: 'คำบรรยายใต้ภาพ (ไม่บังคับ)', type: 'text' },
        ],
      },
    ],
  },
  {
    slug: 'media',
    labels: { singular: 'วิดีโอ / เสียง / ลิงก์คลิป', plural: 'วิดีโอ / เสียง / ลิงก์คลิป' },
    fields: [mediaEmbedGroup],
  },
  {
    slug: 'timeline',
    labels: { singular: 'เส้นเวลา (Timeline)', plural: 'เส้นเวลา (Timeline)' },
    fields: [
      { name: 'heading', label: 'หัวข้อ (ไม่บังคับ)', type: 'text' },
      {
        name: 'items',
        label: 'เหตุการณ์',
        type: 'array',
        fields: [
          { name: 'yearTitle', label: 'ปี พ.ศ. / ช่วงเวลา', type: 'text', required: true },
          { name: 'detail', label: 'รายละเอียดเหตุการณ์', type: 'textarea', required: true },
        ],
      },
    ],
  },
  {
    slug: 'fees',
    labels: { singular: 'ตารางราคา / อัตราค่าบริการ', plural: 'ตารางราคา / อัตราค่าบริการ' },
    fields: [
      { name: 'heading', label: 'หัวตาราง (ไม่บังคับ)', type: 'text' },
      {
        name: 'rows',
        label: 'รายการ (ลากสลับลำดับได้)',
        type: 'array',
        minRows: 1,
        fields: [
          { name: 'testItem', label: 'รายการทดสอบ / โปรแกรม', type: 'text', required: true },
          { name: 'price', label: 'อัตราค่าบริการ (เช่น 700 บาท)', type: 'text', required: true },
        ],
      },
      { name: 'note', label: 'หมายเหตุใต้ตาราง (ไม่บังคับ)', type: 'textarea' },
    ],
  },
  {
    slug: 'button',
    labels: { singular: 'ปุ่มลิงก์', plural: 'ปุ่มลิงก์' },
    fields: [
      { name: 'label', label: 'ข้อความบนปุ่ม', type: 'text', required: true },
      {
        name: 'url',
        label: 'ลิงก์ (ขึ้นต้นด้วย https://)',
        type: 'text',
        required: true,
        validate: (v: unknown) => (typeof v === 'string' && /^https?:\/\//i.test(v)) || 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://',
      },
      {
        name: 'style',
        label: 'รูปแบบปุ่ม',
        type: 'select',
        defaultValue: 'primary',
        options: [
          { label: 'ปุ่มหลัก (สีเข้ม)', value: 'primary' },
          { label: 'ปุ่มรอง (เส้นขอบ)', value: 'outline' },
        ],
      },
    ],
  },
  {
    slug: 'pdf',
    labels: { singular: 'เอกสาร PDF', plural: 'เอกสาร PDF' },
    fields: [
      { name: 'title', label: 'ชื่อเอกสาร', type: 'text' },
      { name: 'file', label: 'ไฟล์ PDF', type: 'upload', relationTo: 'media', required: true, filterOptions: { mimeType: { equals: 'application/pdf' } } },
    ],
  },
]

/**
 * ฟิลด์ "เนื้อหาแบบบล็อก" — เพิ่ม/ลบ/ลากสลับลำดับได้ แยกตามภาษา (ภาษาอังกฤษที่ยังว่างจะใช้ของภาษาไทยแทน)
 * ถ้ามีบล็อก หน้าเว็บจะแสดงเฉพาะบล็อก; ถ้าไม่มี จะแสดงฟิลด์รูปแบบเดิมเหมือนเดิม
 */
export const contentBlocksField: Field = {
  name: 'contentBlocks',
  label: 'เนื้อหาหน้านี้ (เพิ่ม รูป/ข้อความ/อื่น ๆ แล้วลากสลับลำดับได้)',
  admin: { description: 'เมื่อเพิ่มบล็อกแล้ว หน้าเว็บจะแสดงเฉพาะบล็อกตามลำดับนี้ — ข้อมูลรูปแบบเดิมด้านล่างยังไม่ถูกลบ' },
  type: 'blocks',
  localized: true,
  blocks: contentBlocks,
}
