import type { GlobalConfig } from 'payload'

export const HomeSettings: GlobalConfig = {
  slug: 'home-settings',
  label: 'จัดการหน้าแรก',
  access: {
    read: () => true,
    update: ({ req: { user } }: any) => Boolean(user),
  },
  fields: [
    {
      name: 'sections',
      label: 'จัดเรียงลำดับ เปิด-ปิด และตั้งค่าส่วนต่าง ๆ บนหน้าแรก (ลากสลับขึ้น-ลงได้)',
      type: 'blocks',
      labels: { singular: 'ส่วนหน้าแรก', plural: 'ส่วนหน้าแรก' },
      admin: {
        initCollapsed: true,
        description:
          'ลากที่แถบหัวกล่องเพื่อสลับลำดับการแสดงผลบนหน้าแรก คลิกกางกล่องเพื่อตั้งค่าเนื้อหาข้างใน หรือเอาติ๊กถูก "แสดงบนหน้าแรก" ออกเพื่อซ่อนส่วนนั้น',
      },
      defaultValue: [
        { blockType: 'slider', enabled: true, slideInterval: '6', slides: [] },
        { blockType: 'intro', enabled: true, moreLinkUrl: '/about/history' },
        { blockType: 'quickAccess', enabled: true },
        { blockType: 'services', enabled: true },
        { blockType: 'news', enabled: true },
        { blockType: 'projects', enabled: true },
        { blockType: 'reports', enabled: true },
        { blockType: 'events', enabled: true },
      ],
      blocks: [
        {
          slug: 'slider',
          labels: {
            singular: 'ภาพสไลด์ประชาสัมพันธ์ด้านบนสุด (Hero Banner Slider)',
            plural: 'ภาพสไลด์ประชาสัมพันธ์',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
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
            },
            {
              name: 'slides',
              label: 'ภาพสไลด์หน้าแรก (เพิ่มได้หลายภาพ ลากสลับลำดับได้)',
              type: 'array',
              labels: { singular: 'ภาพสไลด์', plural: 'ภาพสไลด์' },
              admin: {
                description: 'แนะนำภาพแนวนอน 16:9 (เช่น 1600×900 px)',
                initCollapsed: false,
              },
              fields: [
                { name: 'image', label: 'ภาพ', type: 'upload', relationTo: 'media', required: true },
                { name: 'alt', label: 'คำอธิบายภาพ (Screen Reader)', type: 'text', localized: true },
                { name: 'caption', label: 'ข้อความบนภาพ (เว้นว่างได้)', type: 'text', localized: true },
                {
                  name: 'linkUrl',
                  label: 'ลิงก์เมื่อคลิกภาพ (เว้นว่างได้ — เช่น https://... หรือ /th/news)',
                  type: 'text',
                  validate: (val?: string | null) => {
                    if (!val || !val.trim()) return true
                    return /^(https:\/\/|\/)/.test(val.trim()) ? true : 'ต้องขึ้นต้นด้วย https:// หรือ /'
                  },
                },
              ],
            },
          ],
        },
        {
          slug: 'intro',
          labels: {
            singular: 'ส่วนแนะนำสถาบันและวิดีโอหน้าแรก (Intro + YouTube)',
            plural: 'ส่วนแนะนำสถาบันและวิดีโอ',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
            {
              name: 'heading',
              label: 'หัวข้อส่วนแนะนำสถาบัน',
              type: 'text',
              localized: true,
              admin: { description: 'เว้นว่างจะใช้ชื่อสถาบันเป็นค่าเริ่มต้น' },
            },
            {
              name: 'introText',
              label: 'ภารกิจหลัก / คำแนะนำสถาบัน (ขึ้นบรรทัดใหม่ด้วย - เพื่อแสดงเป็นรายการ Bullet)',
              type: 'textarea',
              localized: true,
            },
            {
              name: 'youtubeUrl',
              label: 'ลิงก์วิดีโอแนะนำสถาบัน (YouTube)',
              type: 'text',
              admin: { description: 'วางลิงก์ YouTube เช่น https://www.youtube.com/watch?v=... หรือ https://youtu.be/...' },
              validate: (val?: string | null) => {
                if (!val || !val.trim()) return true
                return /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(val.trim())
                  ? true
                  : 'กรุณาวางลิงก์ YouTube ที่ถูกต้อง'
              },
            },
            {
              name: 'moreLinkUrl',
              label: 'ลิงก์ปุ่ม "แสดงรายละเอียดเพิ่มเติม"',
              type: 'text',
              defaultValue: '/about/history',
              admin: { description: 'ค่าเริ่มต้นคือ /about/history' },
            },
          ],
        },
        {
          slug: 'quickAccess',
          labels: {
            singular: 'ทางลัด 4 งานที่พบบ่อย + ประกาศล่าสุด',
            plural: 'ทางลัด 4 งานที่พบบ่อย + ประกาศล่าสุด',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          slug: 'services',
          labels: {
            singular: 'บริการตรวจวิเคราะห์ (Lab Services)',
            plural: 'บริการตรวจวิเคราะห์',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          slug: 'news',
          labels: {
            singular: 'ข่าวประชาสัมพันธ์และกิจกรรม (News)',
            plural: 'ข่าวประชาสัมพันธ์และกิจกรรม',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          slug: 'projects',
          labels: {
            singular: 'โครงการเด่น (Our Projects)',
            plural: 'โครงการเด่น',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          slug: 'reports',
          labels: {
            singular: 'รายงานประจำปี (Annual Reports)',
            plural: 'รายงานประจำปี',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
          ],
        },
        {
          slug: 'events',
          labels: {
            singular: 'ปฏิทินกิจกรรมที่กำลังจะมาถึง (Events)',
            plural: 'ปฏิทินกิจกรรมที่กำลังจะมาถึง',
          },
          fields: [
            { name: 'enabled', label: 'แสดงบนหน้าแรก', type: 'checkbox', defaultValue: true },
          ],
        },
      ],
    },
  ],
}