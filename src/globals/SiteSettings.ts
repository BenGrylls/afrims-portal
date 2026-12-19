import type { GlobalConfig } from 'payload'
import { DAY_OPTIONS, TIME_OPTIONS } from '../lib/hours'
import { MAP_EMBED_HELP, validateMapEmbed, validateMapLink } from '../lib/map'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'ตั้งค่าหน้าแรกและข้อมูลติดต่อ',
  access: {
    read: () => true,
    update: ({ req: { user } }: any) => Boolean(user),
  },
  fields: [
    {
      name: 'logo',
      label: '0. ตราสถาบัน (โลโก้บนหัวเว็บและท้ายเว็บ — แนะนำ PNG/WebP พื้นโปร่งใส สูงอย่างน้อย 160 px)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'splashModal',
      label: '1. หน้าต่างต้อนรับวันสำคัญหน้าแรก (Intro / Splash Modal — ถวายพระพร / ไว้อาลัย)',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          label: 'เปิดแสดงหน้าต่างวันสำคัญเมื่อผู้ชมเข้าสู่หน้าแรก',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'occasionTheme',
          label: 'รูปแบบโทนสีตามวาระโอกาส',
          type: 'select',
          defaultValue: 'royal_gold',
          options: [
            { label: '1. ถวายพระพรชัยมงคล / เฉลิมพระเกียรติ (โทนสีทองอร่าม Royal Gold)', value: 'royal_gold' },
            { label: '2. ถวายความอาลัย / น้อมรำลึก (โทนสีขาว-ดำ-เทาเข้มสุภาพ Mourning)', value: 'mourning' },
            { label: '3. วันสำคัญทั่วไป / กิจกรรมพิเศษสถาบัน (โทนสีเขียว-ทอง สวพท.)', value: 'afrims_green' },
          ],
        },
        {
          name: 'enableSiteGrayscale',
          label: 'ปรับโทนสีทั้งหน้าเว็บไซต์เป็นโทนไว้อาลัย (ขาว-ดำ / ลดสี 85%) อัตโนมัติ',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'displayFrequency',
          label: 'ความถี่ในการแสดงหน้าต่าง',
          type: 'select',
          defaultValue: 'once_per_session',
          options: [
            { label: 'แสดงครั้งเดียวต่อการเปิดเบราว์เซอร์ (ไม่เด้งซ้ำเมื่อกดรีเฟรช)', value: 'once_per_session' },
            { label: 'แสดงทุกครั้งที่เปิดหน้าแรก (เหมาะสำหรับทดสอบพรีวิว)', value: 'always' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'startDate', label: 'เริ่มแสดงตั้งแต่วันที่ (เว้นว่างได้)', type: 'date', admin: { width: '50%', components: { Field: '/components/admin/ThaiDateField#ThaiDateField' } } },
            { name: 'endDate', label: 'สิ้นสุดการแสดงวันที่ (เว้นว่างได้)', type: 'date', admin: { width: '50%', components: { Field: '/components/admin/ThaiDateField#ThaiDateField' } } },
          ],
        },
        {
          name: 'posterImage',
          label: 'รูปภาพแบนเนอร์วันสำคัญ (แนะนำขนาดแนวนอน เช่น 1200x675 หรือ 1280x720 px)',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'headline',
          label: 'ข้อความหัวข้อหลัก (กรณีไม่ใช้ภาพสำเร็จรูป หรือต้องการแสดงข้อความประกอบ เช่น ทรงพระเจริญ / เสด็จสู่สวรรคาลัย)',
          type: 'text',
          localized: true,
        },
        {
          name: 'subheadline',
          label: 'พระนาม / ข้อความรายละเอียด',
          type: 'textarea',
          localized: true,
        },
        {
          name: 'signOffText',
          label: 'คำลงท้ายในนามหน่วยงาน (เช่น ด้วยเกล้าด้วยกระหม่อม ข้าพระพุทธเจ้า กำลังพลสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร)',
          type: 'textarea',
          localized: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'enterButtonText',
              label: 'ข้อความบนปุ่มเข้าเว็บ',
              type: 'text',
              localized: true,
              defaultValue: 'เข้าสู่เว็บไซต์',
            },
            {
              name: 'secondaryButtonLabel',
              label: 'ข้อความปุ่มลิงก์เพิ่มเติม (เช่น ร่วมลงนามถวายพระพร — เว้นว่างได้)',
              type: 'text',
              localized: true,
            },
            {
              name: 'secondaryButtonUrl',
              label: 'URL ลิงก์เพิ่มเติม (เช่น ลิงก์สมุดลงนามออนไลน์)',
              type: 'text',
            },
          ],
        },
      ],
    },
    {
      name: 'hero',
      label: '2. ส่วนหัวหน้าแรก (ข้อความหลัก และภาพสไลด์)',
      type: 'group',
      fields: [
        { name: 'eyebrow', label: 'ข้อความป้ายกำกับด้านบน (เล็ก ๆ เหนือหัวข้อ)', type: 'text', localized: true },
        { name: 'headline', label: 'หัวข้อหลักหน้าแรก', type: 'text', localized: true },
        { name: 'subheadline', label: 'คำอธิบายย่อย', type: 'textarea', localized: true },
        {
          name: 'slideInterval',
          label: 'เลื่อนภาพอัตโนมัติทุกกี่วินาที',
          type: 'select',
          defaultValue: '6',
          options: [
            { label: 'ไม่เลื่อนอัตโนมัติ (ผู้ชมกดเลื่อนเอง)', value: '0' },
            { label: 'ทุก 4 วินาที', value: '4' },
            { label: 'ทุก 6 วินาที', value: '6' },
            { label: 'ทุก 8 วินาที', value: '8' },
            { label: 'ทุก 10 วินาที', value: '10' },
          ],
          admin: { description: 'ใช้เมื่อมีภาพตั้งแต่ 2 ภาพขึ้นไป ผู้ชมกดหยุด/เล่นและกดเลื่อนเองได้เสมอ' },
        },
        {
          name: 'slides',
          label: 'ภาพสไลด์หน้าแรก (เพิ่มได้หลายภาพ เลื่อนลำดับด้วยการลากที่แถบหัวแถว)',
          type: 'array',
          labels: { singular: 'ภาพสไลด์', plural: 'ภาพสไลด์' },
          admin: {
            description: 'แนะนำภาพแนวนอนอัตราส่วน 16:9 (เช่น 1600×900 px) ทุกภาพควรมีขนาดใกล้เคียงกัน ภาพที่สัดส่วนต่างออกไปจะแสดงเต็มภาพโดยมีขอบสีเขียวเข้ม ถ้าไม่ใส่ภาพ หน้าแรกจะแสดงเฉพาะข้อความ',
            initCollapsed: false,
          },
          fields: [
            { name: 'image', label: 'ภาพ', type: 'upload', relationTo: 'media', required: true },
            { name: 'alt', label: 'คำอธิบายภาพสำหรับผู้ใช้ screen reader (ถ้าเว้นว่างจะใช้คำอธิบายของไฟล์)', type: 'text', localized: true },
            { name: 'caption', label: 'ข้อความบนภาพ (เว้นว่างได้)', type: 'text', localized: true },
            {
              name: 'linkUrl',
              label: 'ลิงก์เมื่อคลิกภาพ (เว้นว่างได้ — ใส่ https://… หรือหน้าในเว็บ เช่น /th/news)',
              type: 'text',
              validate: (val?: string | null) => {
                if (!val || !val.trim()) return true
                return /^(https:\/\/|\/)/.test(val.trim()) ? true : 'ต้องขึ้นต้นด้วย https:// หรือ / (หน้าในเว็บ)'
              },
            },
          ],
        },
      ],
    },
    {
      name: 'contactInfo',
      label: '3. ข้อมูลติดต่อสถาบัน (แสดงหน้าติดต่อเรา และท้ายเว็บ)',
      type: 'group',
      fields: [
        { name: 'address', label: 'ที่อยู่สถาบัน', type: 'textarea', localized: true },
        {
          type: 'row',
          fields: [
            { name: 'phone', label: 'หมายเลขโทรศัพท์', type: 'text', localized: true, admin: { width: '50%', description: 'หลายหมายเลขให้คั่นด้วยเครื่องหมายจุลภาค' } },
            { name: 'fax', label: 'หมายเลขโทรสาร', type: 'text', admin: { width: '50%' } },
          ],
        },
        { name: 'email', label: 'อีเมล', type: 'text' },
        {
          name: 'openingHours',
          label: 'วันและเวลาทำการ (เลือกจากรายการ เพิ่มได้หลายเงื่อนไข)',
          type: 'array',
          labels: { singular: 'เงื่อนไข', plural: 'เงื่อนไข' },
          admin: {
            description: 'ตัวอย่าง: เงื่อนไขที่ 1 = จันทร์–ศุกร์ เปิด 08:30–16:30 (พัก 12:00–13:00) / เงื่อนไขที่ 2 = เสาร์–อาทิตย์ ปิดทำการ ถ้าไม่เพิ่มเลย เว็บจะแสดง จันทร์–ศุกร์ 08:30–16:30',
          },
          fields: [
            { name: 'days', label: 'วันที่ใช้เงื่อนไขนี้ (เลือกได้หลายวัน)', type: 'select', hasMany: true, required: true, options: DAY_OPTIONS },
            {
              name: 'mode',
              label: 'สถานะ',
              type: 'select',
              defaultValue: 'open',
              required: true,
              options: [
                { label: 'เปิดทำการ', value: 'open' },
                { label: 'ปิดทำการ', value: 'closed' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'openTime',
                  label: 'เวลาเปิด',
                  type: 'select',
                  options: TIME_OPTIONS,
                  defaultValue: '08:30',
                  admin: { width: '50%', condition: (_: any, sibling: any) => sibling?.mode !== 'closed' },
                },
                {
                  name: 'closeTime',
                  label: 'เวลาปิด',
                  type: 'select',
                  options: TIME_OPTIONS,
                  defaultValue: '16:30',
                  admin: { width: '50%', condition: (_: any, sibling: any) => sibling?.mode !== 'closed' },
                  validate: (val: any, { siblingData }: any) => {
                    if (siblingData?.mode === 'closed') return true
                    if (!val) return 'กรุณาเลือกเวลาปิด'
                    if (siblingData?.openTime && val <= siblingData.openTime) return 'เวลาปิดต้องหลังเวลาเปิด'
                    return true
                  },
                },
              ],
            },
            {
              name: 'hasBreak',
              label: 'มีช่วงพักเที่ยง',
              type: 'checkbox',
              defaultValue: false,
              admin: { condition: (_: any, sibling: any) => sibling?.mode !== 'closed' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'breakStart',
                  label: 'เริ่มพัก',
                  type: 'select',
                  options: TIME_OPTIONS,
                  defaultValue: '12:00',
                  admin: { width: '50%', condition: (_: any, sibling: any) => sibling?.mode !== 'closed' && Boolean(sibling?.hasBreak) },
                },
                {
                  name: 'breakEnd',
                  label: 'สิ้นสุดพัก',
                  type: 'select',
                  options: TIME_OPTIONS,
                  defaultValue: '13:00',
                  admin: { width: '50%', condition: (_: any, sibling: any) => sibling?.mode !== 'closed' && Boolean(sibling?.hasBreak) },
                  validate: (val: any, { siblingData }: any) => {
                    if (siblingData?.mode === 'closed' || !siblingData?.hasBreak) return true
                    if (!val) return 'กรุณาเลือกเวลาสิ้นสุดพัก'
                    if (siblingData?.breakStart && val <= siblingData.breakStart) return 'เวลาสิ้นสุดพักต้องหลังเวลาเริ่มพัก'
                    return true
                  },
                },
              ],
            },
          ],
        },
        {
          name: 'closedOnPublicHolidays',
          label: 'เว้นวันหยุดราชการ (แสดงข้อความ “เว้นวันหยุดราชการ” ต่อท้าย)',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'mapEmbed',
          label: 'แผนที่ Google Maps (วางโค้ดฝังแผนที่)',
          type: 'textarea',
          validate: validateMapEmbed,
          admin: { description: MAP_EMBED_HELP },
        },
        {
          name: 'mapLink',
          label: 'ลิงก์เปิดใน Google Maps / นำทาง (เว้นว่างได้ — ถ้าเว้นว่างจะค้นหาจากที่อยู่ให้เอง)',
          type: 'text',
          validate: validateMapLink,
        },
      ],
    },
  ],
}
