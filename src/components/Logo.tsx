import React from 'react'

/** ตราสถาบัน: ใช้ไฟล์ที่อัปโหลดใน CMS (Site Settings → logo) ถ้าไม่มีจะแสดงสัญลักษณ์สำรอง */
export function Logo({ url, alt, size = 56 }: { url?: string | null; alt: string; size?: number }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={alt} height={size} style={{ height: size, width: 'auto' }} />
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={alt}>
      <rect width="64" height="64" rx="14" fill="rgb(var(--c-dark))" />
      <path d="M32 10L14 18v14c0 12.5 7.7 24.1 18 27 10.3-2.9 18-14.5 18-27V18L32 10z" fill="rgb(var(--c-brand))" stroke="rgb(var(--c-accent))" strokeWidth="3" />
      <path d="M32 21v20M22 31h20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
