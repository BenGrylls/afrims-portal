import React from 'react'

export const WelcomeBanner: React.FC = () => {
  return (
    <div className="afrims-welcome-banner">
      <div>
        <span className="afrims-welcome-banner__badge">AFRIMS ZERO TRUST CMS</span>
        <h2 className="afrims-welcome-banner__title">
          ระบบบริหารจัดการเว็บไซต์ สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร
        </h2>
        <p className="afrims-welcome-banner__desc">
          จัดการเนื้อหาหน้าแรก บริการตรวจทางห้องปฏิบัติการ ประกาศจัดซื้อจัดจ้าง ไฟล์ PDF สื่อวิดีโอ และสิทธิ์เจ้าหน้าที่ได้ครบทุกส่วน
        </p>
      </div>
      <div className="afrims-welcome-banner__actions">
        <a href="/th" target="_blank" rel="noopener noreferrer" className="afrims-btn-gold">
          เปิดดูหน้าเว็บไซต์จริง (/th) ↗
        </a>
        <a href="/admin/globals/site-settings" className="afrims-btn-outline">
          ตั้งค่าหน้าแรก & แบนเนอร์
        </a>
      </div>
    </div>
  )
}