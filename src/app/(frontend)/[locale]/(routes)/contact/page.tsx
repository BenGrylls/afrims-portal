import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'site-settings', locale: locale === 'en' ? 'en' : 'th' })

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-afrims">ติดต่อสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</h1>
      <div className="mt-6 space-y-4 rounded-xl border bg-white p-6 text-sm shadow-sm">
        <div>
          <strong className="text-afrims">สถานที่ติดต่อ:</strong>
          <p className="mt-1">{settings?.contactInfo?.address || '315/6 ถนนราชวิถี แขวงทุ่งพญาไท เขตราชเทวี กรุงเทพมหานคร 10400'}</p>
        </div>
        <div>
          <strong className="text-afrims">โทรศัพท์ / โทรสาร:</strong>
          <p className="mt-1">{settings?.contactInfo?.phone || '(66-2) 354-5309 | โทรสาร: 0-2644-9880'}</p>
        </div>
        <div>
          <strong className="text-afrims">อีเมลสารบรรณ:</strong>
          <p className="mt-1">{settings?.contactInfo?.email || 'saraban_mod0446.23@rta.mi.th'}</p>
        </div>
        <div>
          <strong className="text-afrims">เวลาทำการ:</strong>
          <p className="mt-1">{settings?.contactInfo?.officeHours || 'วันจันทร์ – วันศุกร์ เวลา 08:30 – 16:30 น. (เว้นวันหยุดราชการ)'}</p>
        </div>
      </div>
    </div>
  )
}
