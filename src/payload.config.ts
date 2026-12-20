import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'
import { th } from '@payloadcms/translations/languages/th'
import { en } from '@payloadcms/translations/languages/en'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { LabArticles } from './collections/LabArticles'
import { Procurements } from './collections/Procurements'
import { Newsletters } from './collections/Newsletters'
import { Executives } from './collections/Executives'
import { PastExecutives } from './collections/PastExecutives'
import { Divisions } from './collections/Divisions'
import { ProjectsAndReports } from './collections/ProjectsAndReports'
import { Projects } from './collections/Projects'
import { ProjectBooks } from './collections/ProjectBooks'
import { ProjectDocs } from './collections/ProjectDocs'
import { Achievements } from './collections/Achievements'
import { News } from './collections/News'
import { ExternalLinks } from './collections/ExternalLinks'
import { CalendarEvents } from './collections/CalendarEvents'
import { AuditLogs } from './collections/AuditLogs'
import { HomeSettings } from './globals/HomeSettings'
import { SiteSettings } from './globals/SiteSettings'
import { AboutPages } from './globals/AboutPages'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  upload: {
    limits: { fileSize: 150 * 1024 * 1024 },
    requestSizeLimit: 150 * 1024 * 1024,
  },
  secret: process.env.PAYLOAD_SECRET || 'afrims_local_dev_secret_key_at_least_32_characters_long',
  editor: lexicalEditor(),
  sharp,
  // ข้อความมาตรฐานของระบบ (ปุ่มบันทึก สร้างใหม่ ค้นหา ฯลฯ) เป็นภาษาไทย
  i18n: {
    fallbackLanguage: 'th',
    supportedLanguages: { th, en },
    // “Locale” ของ Payload คือภาษาของเนื้อหา (ไทย/อังกฤษ) ไม่ใช่ที่ตั้ง
    translations: { th: { general: { locale: 'ภาษาของเนื้อหา' } } },
  },
  admin: {
    // ให้ import map อ้างอิงโฟลเดอร์ src (ไม่ขึ้นกับว่ารันคำสั่งจากที่ใด)
    importMap: { baseDir: path.resolve(dirname) },
    avatar: 'default', // ไม่ดึงรูปโปรไฟล์จาก Gravatar (ไม่ส่งอีเมลเจ้าหน้าที่ออกนอกองค์กร)
    theme: 'light', // ใช้ธีมสว่างเสมอ ให้หน้าตาเหมือนกันทุกเครื่อง (ลบบรรทัดนี้ถ้าต้องการให้ตามค่าของเบราว์เซอร์)
    meta: {
      titleSuffix: ' — หลังบ้าน AFRIMS',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }],
    },
    dateFormat: 'd MMM yyyy',
    components: {
      Nav: '/components/admin/AdminNav#AdminNav',
      graphics: {
        Icon: '/components/admin/AfrimsIcon#AfrimsIcon',
        Logo: '/components/admin/AfrimsLogo#AfrimsLogo',
      },
      views: {
        dashboard: { Component: '/components/admin/AdminDashboard#AdminDashboard' },
      },
    },
  },
  localization: {
    locales: [
      { label: 'ไทย', code: 'th' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'th',
    fallback: true,
  },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
  }),
  collections: [
    Users,
    Media,
    LabArticles,
    Procurements, Newsletters,
    Executives,
    PastExecutives,
    Divisions,
    ProjectsAndReports, Projects, ProjectBooks, ProjectDocs, Achievements, News,
    ExternalLinks,
    CalendarEvents,
    AuditLogs,
  ],
  globals: [HomeSettings, SiteSettings, AboutPages],
  plugins: [
    ...(process.env.S3_ENABLED === 'true'
      ? [
          s3Storage({
            collections: { media: true },
            bucket: process.env.S3_BUCKET || 'afrims-media',
            config: {
              endpoint: process.env.S3_ENDPOINT,
              region: process.env.S3_REGION || 'ap-southeast-1',
              forcePathStyle: true,
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY || '',
                secretAccessKey: process.env.S3_SECRET_KEY || '',
              },
            },
          }),
        ]
      : []),
  ],
})