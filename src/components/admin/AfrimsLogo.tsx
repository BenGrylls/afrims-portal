import React from 'react'

/** โลโก้หน้าเข้าสู่ระบบ */
export const AfrimsLogo: React.FC = () => (
  <div className="afrims-admin-logo">
    <svg width="56" height="56" viewBox="0 0 64 64" role="img" aria-label="ตราสถาบัน" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" rx="14" fill="#0B2D1A" />
      <path d="M32 10L14 18v14c0 12.5 7.7 24.1 18 27 10.3-2.9 18-14.5 18-27V18L32 10z" fill="#17603A" stroke="#FE9A00" strokeWidth="3" />
      <path d="M32 21v20M22 31h20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
    <div className="afrims-admin-logo__text">
      <div className="afrims-admin-logo__title">สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</div>
      <div className="afrims-admin-logo__sub">ระบบจัดการเว็บไซต์ (หลังบ้าน)</div>
    </div>
  </div>
)
