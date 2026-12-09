import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { LabArticles } from './collections/LabArticles'
import { Procurements } from './collections/Procurements'
import { Executives } from './collections/Executives'
import { Divisions } from './collections/Divisions'
import { ProjectsAndReports } from './collections/ProjectsAndReports'
import { ExternalLinks } from './collections/ExternalLinks'
import { CalendarEvents } from './collections/CalendarEvents'
import { AuditLogs } from './collections/AuditLogs'
import { SiteSettings } from './globals/SiteSettings'
import { AboutPages } from './globals/AboutPages'

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || 'afrims_local_dev_secret_key_at_least_32_characters_long',
  editor: lexicalEditor(),
  sharp,
  localization: {
    locales: ['th', 'en'],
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
    Procurements,
    Executives,
    Divisions,
    ProjectsAndReports,
    ExternalLinks,
    CalendarEvents,
    AuditLogs,
  ],
  globals: [SiteSettings, AboutPages],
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