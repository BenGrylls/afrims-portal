import type { GlobalConfig } from 'payload'
import { mediaEmbedGroup } from '../fields/mediaEmbedField'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'ตั้งค่าหน้าแรก แบนเนอร์ และหน้าต่างวันสำคัญ',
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
            { name: 'startDate', label: 'เริ่มแสดงตั้งแต่วันที่ (เว้นว่างได้)', type: 'date' },
            { name: 'endDate', label: 'สิ้นสุดการแสดงวันที่ (เว้นว่างได้)', type: 'date' },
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
      name: 'announcementBanner',
      label: '2. แถบประกาศวิ่งด้านบนสุด (Announcement Bar)',
      type: 'group',
      fields: [
        { name: 'enabled', label: 'เปิดแสดงแถบประกาศด้านบน', type: 'checkbox', defaultValue: false },
        { name: 'message', label: 'ข้อความประกาศ', type: 'text', localized: true },
        { name: 'externalUrl', label: 'ลิงก์อ่านเพิ่มเติม (ถ้ามี)', type: 'text' },
      ],
    },
    {
      name: 'hero',
      label: '3. ส่วนหัวหน้าแรก (Hero Section)',
      type: 'group',
      fields: [
        { name: 'eyebrow', label: 'ข้อความป้ายกำกับด้านบน (Eyebrow)', type: 'text', localized: true },
        { name: 'headline', label: 'หัวข้อหลักหน้าแรก (Headline)', type: 'text', localized: true },
        { name: 'subheadline', label: 'คำอธิบายย่อย (Subheadline)', type: 'textarea', localized: true },
        mediaEmbedGroup,
      ],
    },
    {
      name: 'contactInfo',
      label: '4. ข้อมูลติดต่อสถาบัน (แสดงหน้าติดต่อเรา & ท้ายเว็บ)',
      type: 'group',
      fields: [
        { name: 'address', label: 'ที่อยู่สถาบัน', type: 'textarea', localized: true },
        { name: 'phone', label: 'หมายเลขโทรศัพท์ / โทรสาร', type: 'text', localized: true },
        { name: 'email', label: 'อีเมลสารบรรณ', type: 'text' },
        { name: 'officeHours', label: 'วันและเวลาทำการ', type: 'text', localized: true },
      ],
    },
  ],
}