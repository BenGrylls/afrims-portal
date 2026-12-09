# เว็บไซต์สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร (AFRIMS Portal & Online Zero-Trust CMS)

ระบบเว็บไซต์ประชาสัมพันธ์และจัดการเนื้อหา (CMS) โฉมใหม่ของ **สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร (สวพท. / AFRIMS)** ออกแบบตามแนวคิด **Zero Trust Security**, รองรับมาตรฐาน **WCAG 2.1 AA** และ **PDPA** พร้อมรองรับการแก้ไขข้อมูลทุกส่วนบนหน้าเว็บผ่านหน้า Admin ออนไลน์ได้จากทุกที่

## สถาปัตยกรรมและเทคโนโลยีที่ใช้
- **Frontend & SSR:** Next.js 15 (App Router, TypeScript) + Tailwind CSS (ธีมสีเขียวเข้ม `#113d1f` ตัดทอง `#d4a017`)
- **Online Admin CMS:** Payload CMS 3.0 (รองรับ RBAC กำหนดสิทธิ์รายเมนู, Approval Workflow และ Audit Log)
- **Database:** PostgreSQL 16
- **Object Storage:** MinIO / S3 (แยกเก็บไฟล์รูปภาพ, `.mp4`, `.wav` และ `.pdf` แบบ Read-Only)
- **PDF-to-Images Engine:** `poppler-utils (pdftoppm)` + `sharp` แปลงหน้า PDF เป็น `.webp` อัตโนมัติ

## วิธีติดตั้งและรันระบบ (Quick Start)
1. คัดลอกไฟล์ตัวแปรสภาพแวดล้อม:
   ```bash
   cp .env.example .env
