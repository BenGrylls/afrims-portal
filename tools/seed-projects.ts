import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

// โหลดค่า .env อัตโนมัติหากยังไม่มีใน process.env
const envFile = path.resolve(process.cwd(), '.env')
if (fs.existsSync(envFile)) {
  for (const raw of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

const INITIAL_PROJECTS = [
  {
    orderNumber: 1,
    icon: 'graduation',
    linkType: 'external',
    externalUrl: 'https://gistdaportal.gistda.or.th/afrims/smart/',
    tagTh: 'TRAINING',
    tagEn: 'TRAINING',
    titleTh: 'SMART Training',
    titleEn: 'SMART Training',
    summaryTh: 'ระบบและหลักสูตรฝึกอบรมด้านวิทยาศาสตร์การแพทย์ทหารและเทคโนโลยีสารสนเทศภูมิศาสตร์',
    summaryEn: 'Training programs and geospatial health informatics platform for military medical science.',
  },
  {
    orderNumber: 2,
    icon: 'map',
    linkType: 'external',
    externalUrl: 'https://gistdaportal.gistda.or.th/afrims/',
    tagTh: 'GIS MAP',
    tagEn: 'GIS MAP',
    titleTh: 'Thai Fever Risk MA',
    titleEn: 'Thai Fever Risk MA',
    summaryTh: 'ระบบแผนที่เฝ้าระวังและประเมินความเสี่ยงโรคไข้ในประเทศไทยแบบเชิงพื้นที่',
    summaryEn: 'Spatial surveillance and risk mapping system for febrile illnesses in Thailand.',
  },
  {
    orderNumber: 3,
    icon: 'book',
    linkType: 'internal',
    internalPath: '/projects/books/medical-report',
    tagTh: 'REPORT',
    tagEn: 'REPORT',
    titleTh: 'Medical Scientific Report',
    titleEn: 'Medical Scientific Report',
    summaryTh: 'คลังรายงานและเอกสารวิชาการวิทยาศาสตร์การแพทย์ของสถาบัน (เปิดอ่านออนไลน์เต็มจอและดาวน์โหลดได้)',
    summaryEn: 'Archive of medical scientific reports and academic publications from AFRIMS.',
  },
  {
    orderNumber: 4,
    icon: 'award',
    linkType: 'internal',
    internalPath: '/projects/books/iso',
    tagTh: 'ISO',
    tagEn: 'ISO',
    titleTh: 'ISO Certification',
    titleEn: 'ISO Certification',
    summaryTh: 'ใบรับรองมาตรฐานคุณภาพและมาตรฐานห้องปฏิบัติการระดับสากลของสถาบัน',
    summaryEn: 'International quality management and medical laboratory accreditation certificates.',
  },
  {
    orderNumber: 5,
    icon: 'folder',
    linkType: 'internal',
    internalPath: '/projects/docs/km',
    tagTh: 'KM',
    tagEn: 'KM',
    titleTh: 'AFRIMS KM',
    titleEn: 'AFRIMS KM',
    summaryTh: 'คลังการจัดการความรู้ คู่มือปฏิบัติงาน และเอกสารดาวน์โหลดพร้อมระบบค้นหา',
    summaryEn: 'Knowledge Management repository, operational manuals, and searchable downloads.',
  },
  {
    orderNumber: 6,
    icon: 'globe',
    linkType: 'internal',
    internalPath: '/projects/docs/who',
    tagTh: 'WHO',
    tagEn: 'WHO',
    titleTh: 'WHO Collaborating Center',
    titleEn: 'WHO Collaborating Center',
    summaryTh: 'เอกสารความร่วมมือ แนวทางปฏิบัติ และรายงานภายใต้ศูนย์ความร่วมมือองค์การอนามัยโลก',
    summaryEn: 'Guidelines, reports, and publications under the WHO Collaborating Center.',
  },
  {
    orderNumber: 7,
    icon: 'trophy',
    linkType: 'internal',
    internalPath: '/projects/achievements',
    tagTh: 'AWARDS',
    tagEn: 'AWARDS',
    titleTh: 'ผลงานและรางวัล',
    titleEn: 'Achievements & Awards',
    summaryTh: 'ศูนย์รวมผลงานวิจัย นวัตกรรม รางวัลเกียรติยศ บทความวิชาการ และรายงานประจำปีของสถาบัน',
    summaryEn: 'Showcase of research outputs, innovations, honors, latest articles, and annual reports.',
  },
] as const

async function main() {
  const payload = await getPayload({ config })
  let created = 0
  let skipped = 0

  for (const item of INITIAL_PROJECTS) {
    const existing = await payload.find({
      collection: 'projects' as any,
      where: {
        or: [
          { title: { equals: item.titleTh } },
          { orderNumber: { equals: item.orderNumber } },
        ],
      },
      limit: 1,
      depth: 0,
    })

    if (existing.docs.length > 0) {
      console.log(`[ข้าม - มีอยู่แล้ว] #${item.orderNumber} ${item.titleTh}`)
      skipped++
      continue
    }

    const doc = await payload.create({
      collection: 'projects' as any,
      locale: 'th',
      data: {
        title: item.titleTh,
        tag: item.tagTh,
        summary: item.summaryTh,
        icon: item.icon,
        linkType: item.linkType,
        internalPath: 'internalPath' in item ? item.internalPath : undefined,
        externalUrl: 'externalUrl' in item ? item.externalUrl : undefined,
        orderNumber: item.orderNumber,
        published: true,
      } as any,
      context: { skipAutoTranslate: true },
    })

    await payload.update({
      collection: 'projects' as any,
      id: doc.id,
      locale: 'en',
      data: {
        title: item.titleEn,
        tag: item.tagEn,
        summary: item.summaryEn,
      } as any,
      context: { skipAutoTranslate: true },
    })

    console.log(`[สร้างสำเร็จ] #${item.orderNumber} ${item.titleTh} / ${item.titleEn}`)
    created++
  }

  console.log(`\nสรุปผล: สร้างใหม่ ${created} รายการ, ข้าม ${skipped} รายการ`)
  process.exit(0)
}

main().catch((err) => {
  console.error('[Seed Error]', err)
  process.exit(1)
})