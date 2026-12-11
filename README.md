# เว็บไซต์สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร (AFRIMS Portal & Zero Trust CMS)

ระบบพอร์ทัลเว็บไซต์ทางการและระบบบริหารจัดการเนื้อหาออนไลน์ (Online Admin CMS) ของ **สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร (สวพท. / AFRIMS)** พัฒนาด้วยสถาปัตยกรรมสมัยใหม่ที่เน้นความปลอดภัยระดับสูงสุด (Zero Trust Ready), ความโปร่งใสของข้อมูลจัดซื้อจัดจ้าง และการเข้าถึงตามมาตรฐานภาครัฐ WCAG 2.1 AA

---

## 1. สถาปัตยกรรมและเทคโนโลยีหลัก (Tech Stack)

* **Frontend & SSR Framework:** Next.js 15 (App Router) + React + TypeScript
* **Styling & UI System:** Tailwind CSS + CSS Variables (สไตล์ **Bigspring Light Portal**)
* **Headless CMS & Backend:** Payload CMS 3.0 (รันรวมในโปรเจกต์ผ่าน Next.js Route Groups)
* **Database:** PostgreSQL 16 (รันผ่าน Docker Compose)
* **Media & Document Storage:**
  * **โหมดพัฒนาในเครื่อง (Local):** บันทึกไฟล์อัตโนมัติลงโฟลเดอร์ `public/media` (`S3_ENABLED=false`)
  * **โหมดใช้งานจริง (Production):** รองรับการสลับไปใช้ Object Storage มาตรฐาน S3 เช่น Cloudflare R2, AWS S3 หรือ MinIO (`S3_ENABLED=true`)

---

## 2. ระบบอัตลักษณ์และธีมสี (Design System)

เว็บไซต์และหน้าผู้ดูแลระบบ (`/admin`) ใช้ระบบสีเดียวกันทั้งโปรเจกต์ โดยกำหนดไว้ใน `tailwind.config.ts`, `src/app/(frontend)/[locale]/globals.css` และ `src/app/(payload)/custom.css`:

| บทบาทของสี | รหัสสี (Hex) | การนำไปใช้งาน |
| :--- | :--- | :--- |
| **Primary (Navy Blue)** | `#0B2545` | แถบด้านบน, Footer, หัวข้อหลัก (`H1`–`H2`), แถบเมนูหน้า Admin |
| **Secondary (Medical Blue)** | `#1D63B8` | ปุ่มหลัก (Primary CTA), ลิงก์, ไอคอนบริการ, สถานะแท็บที่เลือก (Active) |
| **Surface (Sky Tint)** | `#F4F7FA` / `#EBF3FA` | พื้นหลังสลับแต่ละ Section, พื้นหลังวงกลมไอคอน และการ์ดข้อมูล |
| **Accent (Military Gold)** | `#C59B27` | เส้นขอบเน้นความสำคัญ, ป้ายกำกับ (Badge), เส้นคั่นหัวข้อ และขอบบน Footer |
| **Typography Ink** | `#1E293B` / `#475569` | สีข้อความเนื้อหาหลักและคำอธิบายรอง บนพื้นหลังขาว `#FFFFFF` |

* **ชุดฟอนต์หลัก:** `Prompt`, `Sarabun` และ `Inter`
* **ฟีเจอร์การเข้าถึง (Accessibility):** รองรับการปรับขนาดตัวอักษร 3 ระดับ (`ก-`, `ก`, `ก+`), โหมดสีตัดกันสูง (High Contrast Mode) และการสลับภาษา ไทย (`TH`) / อังกฤษ (`EN`)

---

## 3. โครงสร้างข้อมูลและฟีเจอร์หลัก (100% Database-Driven)

โปรเจกต์นี้ **ไม่มีการฝังข้อมูลจำลอง (Mockup) ค้างไว้ในโค้ด** ข้อมูลและตัวเลขสถิติทุกจุดบนหน้าเว็บไซต์ดึงมาจากฐานข้อมูล PostgreSQL แบบเรียลไทม์ทั้งหมด

### 3.1 Globals (ตั้งค่าระดับเว็บไซต์ 2 หมวด)
1. **`site-settings` (ตั้งค่าเว็บไซต์หลัก):**
   * **หน้าต่างต้อนรับวันสำคัญ (Intro / Splash Modal):** ระบบเปิด/ปิดป๊อปอัปหน้าแรกสำหรับถวายพระพร ถวายความอาลัย หรือประชาสัมพันธ์วันสำคัญ รองรับทั้งรูปแบนเนอร์สำเร็จรูป การจัดข้อความในกรอบสีทอง ปุ่มลิงก์สมุดลงนามออนไลน์ และสวิตช์ปรับโทนสีเว็บไซต์สำหรับช่วงไว้ทุกข์
   * **แถบประกาศด่วน (Announcement Banner):** แถบแจ้งเตือนด้านบนสุดของหน้าเว็บ (เปิด/ปิดและแนบลิงก์ได้)
   * **ส่วนหัวหน้าแรก (Split Hero Section):** แก้ไขป้าย Eyebrow, หัวข้อหลัก, คำอธิบายย่อย และอัปโหลดรูปภาพแบนเนอร์ (แนะนำขนาด `1280 × 800 px` หรือ `1600 × 900 px`) หรือฝังวิดีโอ
   * **ข้อมูลติดต่อสถาบัน (Contact Info):** ที่อยู่, โทรศัพท์/โทรสาร, อีเมลสารบรรณ และเวลาทำการ
2. **`about-pages` (ข้อมูลเกี่ยวกับเรา 4 แท็บย่อย):**
   * ประวัติความเป็นมา พร้อมระบบสร้างเส้นเวลาเหตุการณ์สำคัญ (`timeline`)
   * โครงสร้างองค์กร (รองรับรูปภาพ วิดีโอ และไฟล์ PDF ผังโครงสร้าง)
   * วิสัยทัศน์ พันธกิจ และยุทธศาสตร์ (`missions`)
   * วัฒนธรรมองค์กรและคำขวัญ

### 3.2 Collections (ตารางข้อมูลหลัก 10 คอลเลกชัน)
1. **`lab-articles`:** บทความและบริการตรวจทางห้องปฏิบัติการ แยกตาม 5 หมวดหลัก พร้อมรายละเอียดสิ่งส่งตรวจ (`detailsText`), ตารางอัตราค่าบริการ (`feeRates`), สื่อวิดีโอ และไฟล์ PDF คู่มือ
2. **`procurements`:** ประกาศจัดซื้อจัดจ้างและเอกสารเผยแพร่ แยกตาม 7 หมวดหมู่ (แผนจัดซื้อจัดจ้าง, TOR, ประกาศเชิญชวน, ราคากลาง, ผู้ชนะการเสนอราคา, ข้อมูลสาระสำคัญในสัญญา และ **สื่อประชาสัมพันธ์/จดหมายข่าว**) พร้อมระบบกลั่นกรองสถานะ (`Draft` → `Pending Review` → `Published`)
3. **`projects-and-reports`:** โครงการเด่นของสถาบัน และรายงานประจำปี (Annual Report)
4. **`executives`:** รายนามผู้บังคับบัญชาปัจจุบัน และทำเนียบผู้บังคับบัญชาในอดีต
5. **`divisions`:** ข้อมูลภารกิจและหน่วยงานย่อยของ 4 กองหลัก (กองอำนวยการ, กองวิจัย, กองวิเคราะห์ และหน่วยงานอื่น ๆ)
6. **`calendar-events`:** ปฏิทินกิจกรรมสถาบันและวันหยุดราชการ แสดงผลบนตารางปฏิทินรายเดือนแบบคลิกเลือกวันได้
7. **`external-links`:** ลิงก์หน่วยงานความร่วมมือและระบบงานภายนอก
8. **`media`:** คลังไฟล์รูปภาพ วิดีโอ เสียง และเอกสาร PDF (บังคับระบุ `Alt Text` เพื่อรองรับมาตรฐาน WCAG)
9. **`users`:** บัญชีเจ้าหน้าที่พร้อมระบบกำหนดสิทธิ์รายเมนู (RBAC 5 ระดับบทบาท)
10. **`audit-logs`:** บันทึกประวัติการเพิ่ม แก้ไข และลบข้อมูลของเจ้าหน้าที่แบบแก้ไขย้อนหลังไม่ได้ (Immutable Audit Trail)

---

## 4. โครงสร้างโฟลเดอร์สำคัญ (Project Structure)

```text
afrims-portal/
├── public/
│   ├── icon.svg                         # ไอคอนเว็บไซต์และหน้า Admin
│   └── media/                           # โฟลเดอร์เก็บไฟล์อัปโหลดในโหมด Local (ไม่อัปขึ้น Git)
├── src/
│   ├── app/
│   │   ├── (frontend)/[locale]/         # ส่วนหน้าบ้านสำหรับประชาชน (/th, /en)
│   │   │   ├── (routes)/                # หน้าย่อยแยกตามเส้นทางเมนู
│   │   │   ├── globals.css              # CSS Variables และสไตล์ธีม Bigspring Light
│   │   │   ├── layout.tsx               # โหลดฟอนต์ไทย/อังกฤษ และโครงร่างหลัก
│   │   │   └── page.tsx                 # ดึงข้อมูลสดจาก PostgreSQL ส่งเข้า Portal
│   │   └── (payload)/                   # ส่วนหลังบ้าน Payload CMS (/admin, /api)
│   │       ├── admin/[[...segments]]/   # หน้า Admin UI และ importMap.js
│   │       ├── api/[...slug]/           # REST API ของ Payload CMS
│   │       ├── custom.css               # ธีมสีน้ำเงินกรมท่า-ทองของหน้า Admin
│   │       └── layout.tsx               # Layout หลักของระบบหลังบ้าน
│   ├── collections/                     # โครงสร้างตารางฐานข้อมูลทั้ง 10 คอลเลกชัน
│   ├── globals/                         # โครงสร้างข้อมูล SiteSettings และ AboutPages
│   ├── components/
│   │   ├── admin/                       # โลโก้ ไอคอน และแบนเนอร์ต้อนรับในหน้า /admin
│   │   ├── AfrimsExactPortal.tsx        # คอมโพเนนต์หลักส่วนบน (Navbar, Hero, Services, Projects)
│   │   ├── AfrimsPortalSections.tsx     # คอมโพเนนต์ส่วนล่าง (News, Docs, Calendar, Footer, Splash Modal)
│   │   ├── SafeVideoEmbed.tsx           # ตัวแปลงลิงก์วิดีโอภายนอกผ่าน Domain Allowlist
│   │   └── PdfDocumentViewer.tsx        # ตัวแสดงผลเอกสาร PDF และปุ่มดาวน์โหลด
│   ├── fields/                          # ฟิลด์กลางสำหรับแนบสื่อและฝังวิดีโอ
│   ├── lib/                             # ระบบสิทธิ์ RBAC, Audit Hook และ Video Allowlist
│   ├── middleware.ts                    # ตรวจสอบ Cloudflare Access JWT สำหรับเส้นทาง /admin
│   └── payload.config.ts                # ไฟล์ตั้งค่าหลักของ Payload CMS 3
├── .env.example                         # ตัวอย่างตัวแปรสภาพแวดล้อม
├── docker-compose.yml                   # ตั้งค่าคอนเทนเนอร์ PostgreSQL 16
├── next.config.ts                       # ตั้งค่า CSP Headers และ Redirects
└── tailwind.config.ts                   # ตั้งค่าพาเลตสีและฟอนต์ของโปรเจกต์
```

---

## 5. วิธีติดตั้งและรันระบบในเครื่อง (Local Development)

### 5.1 สิ่งที่ต้องติดตั้งล่วงหน้า
* **Node.js** เวอร์ชัน 20.x ขึ้นไป
* **Docker Desktop** (สำหรับรันฐานข้อมูล PostgreSQL 16)

### 5.2 ขั้นตอนเริ่มต้นใช้งาน
1. คัดลอกไฟล์ตั้งค่าสภาพแวดล้อมจาก `.env.example` เป็น `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
   *(ตรวจสอบให้แน่ใจว่า `S3_ENABLED=false` และ `ENFORCE_CF_ACCESS=false` สำหรับการทดสอบบนเครื่อง)*

2. สั่งรันฐานข้อมูล PostgreSQL ผ่าน Docker:
   ```powershell
   docker compose up -d
   ```

3. ติดตั้งแพ็กเกจทั้งหมด:
   ```powershell
   npm install
   ```

4. สร้างไฟล์ TypeScript Types และ Import Map ของ Payload CMS:
   ```powershell
   npx payload generate:types
   npx payload generate:importmap
   ```

5. เริ่มรันเซิร์ฟเวอร์พัฒนา:
   ```powershell
   npm run dev
   ```
   * **หน้าเว็บไซต์สาธารณะ:** `http://localhost:3000/th`
   * **หน้าผู้ดูแลระบบ (Admin CMS):** `http://localhost:3000/admin`

---

## 6. คำสั่งดูแลรักษาเมื่อแก้ไขโครงสร้างโค้ด (Maintenance)

* **เมื่อเพิ่มหรือแก้ไขฟิลด์ใน `src/collections/` หรือ `src/globals/`:**
  1. รันคำสั่ง `npx payload generate:types` เพื่ออัปเดตไฟล์ `payload-types.ts`
  2. เมื่อสั่ง `npm run dev` ครั้งแรก หากระบบถามยืนยันการอัปเดตตารางใน Terminal (เช่น `Is ... column created or renamed?`) ให้เลือกตัวเลือกแรก **`+ ... create column`** แล้วกด **Enter**

* **เมื่อเพิ่มหรือแก้ไขคอมโพเนนต์ของหน้า Admin (`src/components/admin/`):**
  * ต้องรันคำสั่ง `npx payload generate:importmap` 1 ครั้งก่อนรันเซิร์ฟเวอร์

---

## 7. มาตรการความปลอดภัยและการนำขึ้นใช้งานจริง (Security & Production)

1. **ห้ามนำไฟล์ความลับขึ้น Git เด็ดขาด:** ตรวจสอบว่าไฟล์ `.gitignore` มีรายการ `.env`, `.env.local`, `.next/` และ `public/media/*` ครบถ้วนเสมอ
2. **การเปิดใช้งาน Cloudflare Zero Trust บน Production:**
   * ตั้งค่า `ENFORCE_CF_ACCESS=true` ใน `.env` ของเซิร์ฟเวอร์จริง
   * ระบุค่า `CF_ACCESS_TEAM_DOMAIN` และ `CF_ACCESS_AUD_TAG` เพื่อให้ `src/middleware.ts` บล็อกการเข้าถึง `/admin` ที่ไม่ได้ผ่านเกตเวย์ยืนยันตัวตน 2 ชั้น (2FA)
3. **ความปลอดภัยของสื่อภายนอกและ CSP:**
   * ระบบจำกัดเฉพาะโดเมนวิดีโอที่อนุญาต (`youtube.com`, `youtube-nocookie.com`, `facebook.com`, `tiktok.com`, `vimeo.com`) ใน `next.config.ts` และ `videoAllowlist.ts` เพื่อป้องกันช่องโหว่ XSS