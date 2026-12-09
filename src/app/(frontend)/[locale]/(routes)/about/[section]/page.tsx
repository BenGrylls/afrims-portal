import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SafeVideoEmbed } from '@/components/SafeVideoEmbed'

export default async function AboutSubPage({
  params,
}: {
  params: Promise<{ locale: string; section: string }>
}) {
  const { locale, section } = await params
  const payload = await getPayload({ config })
  const about: any = await payload.findGlobal({
    slug: 'about-pages',
    locale: locale === 'en' ? 'en' : 'th',
  })

  const titles: Record<string, string> = {
    history: 'ประวัติความเป็นมา',
    structure: 'โครงสร้างองค์กร',
    vision: 'วิสัยทัศน์ พันธกิจ ยุทธศาสตร์',
    culture: 'วัฒนธรรมองค์กร คำขวัญ',
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="text-xs font-bold uppercase text-afrims-light">เกี่ยวกับเรา</div>
      <h1 className="mt-1 text-2xl font-bold text-afrims">{titles[section] || 'เกี่ยวกับเรา'}</h1>

      <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
        {section === 'vision' && (
          <div>
            <h2 className="text-lg font-bold text-afrims">วิสัยทัศน์</h2>
            <p className="mt-2 text-base font-medium">
              {about?.visionMission?.vision || 'เป็นเลิศด้านการวิจัยทางการแพทย์ทหาร เป็นที่ยอมรับในระดับประเทศและภูมิภาค'}
            </p>
          </div>
        )}
        {section === 'structure' && (
          <div>
            <p className="text-sm text-gray-700">
              {about?.structure?.description || 'โครงสร้างองค์กรสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร'}
            </p>
            <SafeVideoEmbed videoUrl={about?.structure?.mediaAttachment?.externalVideoUrl} />
          </div>
        )}
        {section === 'culture' && (
          <div>
            <h2 className="text-lg font-bold text-afrims">{about?.cultureMotto?.motto || 'วัฒนธรรมองค์กรและคำขวัญ'}</h2>
            <SafeVideoEmbed videoUrl={about?.cultureMotto?.mediaAttachment?.externalVideoUrl} />
          </div>
        )}
        {section === 'history' && (
          <div>
            <p className="text-sm text-gray-700">ประวัติความเป็นมาสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร (ก่อตั้ง พ.ศ. 2501 / วันสถาปนา 6 มิถุนายน พ.ศ. 2504)</p>
            <SafeVideoEmbed videoUrl={about?.history?.mediaAttachment?.externalVideoUrl} />
          </div>
        )}
      </div>
    </div>
  )
}