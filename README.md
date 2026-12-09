# ทำเนียบสมาชิกสภาผู้แทนราษฎร (Thai Parliament Member Management System)

ระบบจัดการข้อมูลสมาชิกสภาผู้แทนราษฎรไทย (Modern Government Dashboard) พัฒนาด้วย **React 19 + TypeScript + Vite + Tailwind CSS v4** พร้อมระบบ **Automatic Image-to-WebP Pipeline** ที่แปลงรูปภาพทุกภาพที่นำเข้าสู่ระบบเป็นไฟล์ `.webp` โดยอัตโนมัติ

---

## ภาพตัวอย่างหน้าจอ (Screenshots)

### 1. หน้าหลัก (Hero Header, Action Tiles และฟอร์มลงทะเบียนสมาชิกใหม่)
![หน้าหลักและฟอร์มลงทะเบียนสมาชิกใหม่](./docs/screenshot-dashboard.png)

### 2. ทำเนียบรายชื่อสมาชิกทั้งหมด (5-Column Responsive Directory)
![ทำเนียบรายชื่อสมาชิกทั้งหมด](./docs/screenshot-directory.png)

---

## ฟีเจอร์หลัก (Features)

- **Modern Government Dashboard UI**:
  - Fixed Left Sidebar พร้อมโลโก้รัฐสภา เมนูหลัก (`หน้าหลัก`, `สมาชิกสภา`, `นำเข้าข้อมูล`, `ข้อมูลทั้งหมด`, `ตั้งค่า`) และ Responsive Drawer บนมือถือ/แท็บเล็ต
  - Hero Header พร้อมภาพประกอบอาคารรัฐสภา ธงชาติไทย และแถบเรขาคณิตสีแดง-ขาว-น้ำเงิน
  - Action Tiles สำหรับเพิ่มสมาชิกใหม่ และนำเข้า/ส่งออกข้อมูลสมาชิก (JSON)
  - ฟอร์มลงทะเบียนและแก้ไขข้อมูลสมาชิก 2 คอลัมน์ พร้อม Validation (`react-hook-form` + `zod`)
  - ทำเนียบรายชื่อสมาชิกแบบ 5 คอลัมน์บนหน้าจอใหญ่ (3 / 2 / 1 คอลัมน์ตามขนาดหน้าจอ) พร้อมช่องค้นหา, Pagination, และ Profile Detail Modal
- **ครบทุกความสามารถ CRUD & Data Management**:
  - เพิ่ม / ดูรายละเอียด / แก้ไข / ลบ ข้อมูลสมาชิก
  - ค้นหาจากชื่อ-นามสกุล, พรรคการเมือง, จังหวัด หรือกระทรวง
  - นำเข้าข้อมูลตัวอย่าง (10 คน), นำเข้าข้อมูล ส.ส. ทั้งหมดจากฐานข้อมูล, อัปโหลดไฟล์ JSON และส่งออกข้อมูลเป็น JSON
- **Automatic Image-to-WebP Pipeline (`sharp`)**:
  - แปลงรูปภาพจากทุกจุดนำเข้า (อัปโหลดไฟล์, เปลี่ยนรูป, นำเข้าจาก URL, นำเข้าแบบ Bulk JSON) เป็น **WebP** อัตโนมัติ
  - ตรวจสอบ File Signature (Magic Bytes) จริง, ปรับ EXIF Auto-Rotate, Strip Metadata และรักษาความโปร่งใส (Alpha Transparency)
  - ป้องกัน **SSRF** สำหรับการนำเข้ารูปภาพจาก URL ภายนอก (บล็อก `localhost`, Private IP และเครือข่ายภายใน)
  - ลบไฟล์ WebP เก่าอย่างปลอดภัยเมื่อมีการเปลี่ยนรูปหรือลบสมาชิก (ป้องกัน Path Traversal และไม่ลบไฟล์ที่ยังมีรายการอื่นอ้างอิง)

---

## ค่ามาตรฐานการประมวลผลรูปภาพ (WebP Pipeline Config)

| รายการ | ค่าที่กำหนด |
| :--- | :--- |
| **Output Format** | `WebP` (`image/webp`) |
| **Quality** | `82` (`effort: 5`) |
| **Profile Photo** | สูงสุด `512 × 512 px` (`withoutEnlargement: true`) |
| **Thumbnail** | สูงสุด `256 × 256 px` |
| **Max Upload Size** | `10 MB` |
| **Supported Inputs** | `JPG`, `JPEG`, `PNG`, `WebP`, `HEIC`, `AVIF` |
| **Metadata & Orientation** | Strip EXIF + Auto-Rotate |
| **Filename** | `UUID.webp` และ `UUID_thumb.webp` |

---

## โครงสร้างโปรเจกต์ (Project Structure)

```text
thai-mp-registry/
├── docs/
│   ├── screenshot-dashboard.png   # ภาพหน้าจอหลักและฟอร์มลงทะเบียน
│   └── screenshot-directory.png   # ภาพหน้าจอทำเนียบรายชื่อสมาชิก
├── public/
│   ├── logo.webp                  # โลโก้และ Favicon ของระบบ
│   └── uploads/                   # ที่จัดเก็บไฟล์รูปภาพ .webp ที่ผ่านการแปลงแล้ว
├── server/
│   ├── imageService.ts            # ศูนย์กลางการแปลงรูปเป็น WebP (Sharp + SSRF Guard)
│   └── viteImagePlugin.ts         # Vite Middleware สำหรับ /api/images/* และ /uploads/*
├── src/
│   ├── component/
│   │   ├── HeroHeader.tsx         # แบนเนอร์ส่วนหัวพร้อมภาพอาคารรัฐสภา
│   │   ├── MemberCard.tsx         # การ์ดสมาชิกพร้อมปุ่มดูประวัติ / แก้ไข / ลบ
│   │   ├── MemberForm.tsx         # ฟอร์มลงทะเบียน/แก้ไข + อัปโหลดรูป Auto-WebP
│   │   ├── MemberList.tsx         # ตารางรายชื่อ 5 คอลัมน์, ค้นหา, Pagination, Modal
│   │   └── Sidebar.tsx            # แถบเมนูด้านซ้ายและ Mobile Drawer
│   ├── data/
│   │   └── mpsData.json           # ฐานข้อมูลสมาชิกสภาผู้แทนราษฎร
│   ├── services/
│   │   └── imageService.ts        # Frontend Client สำหรับเชื่อมต่อ WebP Pipeline
│   ├── types/
│   │   └── member.ts              # Zod Schema และ TypeScript Types
│   ├── utils/
│   │   └── dataLoader.ts          # โหลด / นำเข้า / ส่งออกข้อมูลสมาชิก (JSON)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## การติดตั้งและใช้งาน (Getting Started)

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. รันโหมดพัฒนา (Development Server)
```bash
npm run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:5173` (ระบบ API แปลงภาพ `/api/images/*` ทำงานร่วมกับ Vite Dev Server อัตโนมัติ)

### 3. Build สำหรับ Production
```bash
npm run build
```

### 4. พรีวิว Production Build
```bash
npm run preview
```

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend**: React 19, TypeScript, Vite 7, Tailwind CSS v4, Lucide React
- **Form & Validation**: React Hook Form, Zod
- **Image Processing**: Sharp (Node.js)
