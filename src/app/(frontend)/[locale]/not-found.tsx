import React from 'react'
import Link from 'next/link'

// แสดงสองภาษาเพราะหน้า not-found ไม่ได้รับพารามิเตอร์ locale
export default function NotFound() {
  return (
    <div className="container-site py-20 text-center">
      <p className="font-heading text-6xl font-bold text-brand" aria-hidden="true">404</p>
      <h1 className="mt-4 text-3xl font-bold">ไม่พบหน้าที่ต้องการ</h1>
      <p className="mt-1 text-lg text-muted" lang="en">Page not found</p>
      <p className="mx-auto mt-3 max-w-md text-muted">หน้านี้อาจถูกย้ายหรือที่อยู่ไม่ถูกต้อง</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/th" className="btn btn-primary">กลับหน้าหลัก</Link>
        <Link href="/en" className="btn btn-outline" lang="en">Home (English)</Link>
      </div>
    </div>
  )
}
