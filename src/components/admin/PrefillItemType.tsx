'use client'
import { useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { useDocumentInfo, useField } from '@payloadcms/ui'

const ALLOWED = ['news', 'annual_report', 'project']

/**
 * ฟิลด์แบบ UI (ไม่มีในฐานข้อมูล) — อ่าน ?itemType=news จากลิงก์ “ลงข่าวประชาสัมพันธ์”
 * แล้วเลือกประเภทให้ล่วงหน้า เพื่อไม่ให้ข่าวถูกบันทึกเป็น “โครงการเด่น” (ค่าตั้งต้นของระบบ)
 * ฟอร์มของ Payload โหลดค่าเริ่มต้นหลังหน้าแสดงผล จึงต้องลองตั้งซ้ำจนกว่าจะติด (สูงสุด 12 ครั้ง)
 */
export const PrefillItemType = () => {
  const params = useSearchParams()
  const { id } = useDocumentInfo()
  const { value, setValue } = useField<string>({ path: 'itemType' })
  const attempts = useRef(0)
  const settled = useRef(false)

  useEffect(() => {
    if (id || settled.current) return
    const want = params?.get('itemType')
    if (!want || !ALLOWED.includes(want)) return
    if (value === want) {
      settled.current = true
      return
    }
    if (attempts.current >= 12) return
    attempts.current += 1
    const timer = setTimeout(() => setValue(want), 250)
    return () => clearTimeout(timer)
  }, [params, id, value, setValue])

  return null
}
