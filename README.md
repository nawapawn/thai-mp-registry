# ทำเนียบสมาชิกสภาผู้แทนราษฎร (Thai Parliament Member Management System)

เว็บแอปพลิเคชันระบบจัดการฐานข้อมูลสมาชิกสภาผู้แทนราษฎรไทย ออกแบบในสไตล์ **Modern Government Dashboard** ที่รองรับการใช้งานทั้ง **Desktop** และ **Mobile-First** อย่างสมบูรณ์ พัฒนาด้วย **React 19 + TypeScript + Vite + Tailwind CSS v4** พร้อมระบบ **Automatic Image-to-WebP Pipeline (`sharp`)** ที่แปลงรูปภาพทุกภาพที่นำเข้าสู่ระบบเป็นไฟล์ `.webp` โดยอัตโนมัติ

---

## ภาพตัวอย่างหน้าจอจริง (Screenshots)

### 1. หน้าหลักบน Desktop (Sidebar, Photorealistic Hero Banner, Action Tiles และฟอร์มลงทะเบียน)
![หน้าหลักและฟอร์มลงทะเบียนสมาชิกใหม่](./docs/desktop-dashboard-v2.png)

### 2. ทำเนียบรายชื่อสมาชิกบน Desktop (ตัวกรองเรียงลำดับ, Dropdown พรรคทั้งหมดจาก JSON, การ์ด 5 คอลัมน์ และ Footer)
![ทำเนียบรายชื่อสมาชิกทั้งหมด](./docs/desktop-directory-v2.png)

### 3. มุมมอง Mobile-First (390×844 — Mobile Header, Hero Banner, 2 Action Cards, ฟอร์ม 1–2 คอลัมน์ และ Fixed Bottom Navigation)
![หน้าจอมือถือ Mobile-First Government Dashboard](./docs/mobile-dashboard-v2.png)

---

## แนวคิดการออกแบบ UX/UI (Design System & Experience)

### 1. อัตลักษณ์และโทนสี (Visual Identity & Thai Tricolor System)
- **สัดส่วนสี 85% Neutral / 15% Accent**: ใช้สีพื้นหลังเทาอ่อน (`#F4F5F7`), การ์ดสีขาว (`#FFFFFF`), เส้นขอบบาง (`#E5E7EB` / `#D1D5DB`) และตัวอักษรสีกรมท่าเข้ม (`#17243A`) เพื่อความน่าเชื่อถือ อ่านง่าย และลดความล้าสายตา
- **ลำดับสีธงไตรรงค์อย่างถูกต้อง (`แดง · ขาว · น้ำเงิน[2x] · ขาว · แดง`)**:
  - **Thai Red (`#A51931` / `#C8102E`)**: ใช้สำหรับ Primary Action (`เพิ่มสมาชิกใหม่`), เมนู Active และปุ่มลบ
  - **Thai Blue (`#1D2B53` / `#0033A0`)**: ใช้สำหรับ Sidebar, Secondary Action, ตัวกรองที่เลือกอยู่ และการเน้นหัวข้อ
  - **แถบไตรรงค์**: ปรากฏอย่างมีจังหวะที่แถบบนสุดของหน้าเว็บ, เส้นคั่นใต้กล่องโลโก้ Sidebar, ริบบิ้นเฉียงมุมซ้ายบนของการ์ดสมาชิก, การ์ดนำเข้าข้อมูล และ Footer
- **Typography & Compact Scale**: ใช้ฟอนต์ `Noto Sans Thai` พร้อมตั้งค่า `html { font-size: 13.5px; }` เพื่อย่อสัดส่วนทุกองค์ประกอบให้กระชับ คมชัด และแสดงข้อมูลได้ครบถ้วนในหน้าจอเดียว

### 2. การออกแบบสำหรับ Desktop vs Mobile-First
- **Desktop (`≥ 1024px`)**:
  - **Fixed Left Sidebar (`240px`)**: กล่องโลโก้พื้นหลังขาวสะอาดตาเพื่อให้ตราสัญลักษณ์เด่นชัด พร้อม Badge แสดงจำนวนสมาชิกแบบเรียลไทม์บนเมนู `สมาชิกสภา`
  - **Photorealistic Hero Banner**: ใช้ภาพอาคารรัฐสภาไทยและริบบิ้นธงไตรรงค์แบบ Panoramic (`/hero-banner.webp`) ปรับจุดโฟกัส (`object-[center_64%]`) พร้อม Scrim สีขาวฝั่งซ้ายให้หัวข้อภาษาไทยอ่านชัดเจน
  - **5-Column Member Directory**: การ์ดสมาชิกจัดกรอบรูปถ่าย `96×96 px` ตรงกลางพร้อมพื้นที่สีขาวรอบกรอบ เพื่อควบคุมพื้นหลังรูปถ่ายที่หลากสีให้ดูกลมกลืนเป็นระเบียบ
- **Mobile-First (`320px – 1023px`)**:
  - **White Mobile Header**: ปุ่ม Hamburger (44×44 px) ด้านซ้าย, โลโก้ทางการตรงกลาง, ปุ่มแจ้งเตือน/ตั้งค่าด้านขวา และแถบไตรรงค์ด้านล่าง
  - **Fixed Bottom Navigation**: เมนูตรึงด้านล่าง 5 ปุ่ม (`หน้าหลัก`, `สมาชิกสภา`, `นำเข้าข้อมูล`, `ข้อมูลทั้งหมด`, `ตั้งค่า`) รองรับ `safe-area-inset-bottom` และขนาดปุ่ม ≥ 48px
  - **Adaptive Form**: ย้ายกล่องอัปโหลดรูปขึ้นด้านบนเต็มความกว้าง, จัดช่องกรอกแบบ 1–2 คอลัมน์ตามความยาวข้อมูล และปุ่ม `ยกเลิก / เพิ่มสมาชิก` คู่กันแบบกดง่าย
  - **Horizontal Profile Cards**: บนมือถือเปลี่ยนการ์ดสมาชิกเป็นแนวนอน (รูปซ้าย `80×80 px`, ชื่อ + ป้ายพรรค + ปุ่มดู/แก้ไข/ลบ ด้านขวา) เพื่อการเลื่อนดูที่รวดเร็วเหมือนแอปมือถือจริง

### 3. การค้นหาและกรองข้อมูลที่ใช้งานง่าย
- **เรียงลำดับ (`เพิ่งเพิ่มล่าสุด` / `เก่าสุด`)**: ตั้งค่าเริ่มต้นเป็น **เพิ่งเพิ่มล่าสุด** เพื่อให้สมาชิกที่ลงทะเบียนใหม่แสดงอยู่ลำดับแรกสุดทันที
- **Custom Party Filter Dropdown**: สร้าง Dropdown แทน `<select>` พื้นฐานของเบราว์เซอร์ ดึงรายชื่อพรรคการเมืองทั้งหมดจาก `src/data/mpsData.json` เรียงตามตัวอักษรไทย พร้อมเครื่องหมายถูกเมื่อเลือก
- **Real-time Search & Pagination**: ค้นหาจากชื่อ-นามสกุล, พรรคการเมือง, จังหวัด หรือกระทรวง พร้อมแบ่งหน้าอัตโนมัติ

---

## ระบบจัดการรูปภาพอัตโนมัติ (Automatic Image-to-WebP Pipeline)

ทุกจุดนำเข้ารูปภาพในระบบ (อัปโหลดไฟล์, เปลี่ยนรูป, นำเข้าจาก URL ในฟอร์ม, นำเข้าไฟล์ JSON แบบกลุ่ม) จะถูกส่งผ่านศูนย์กลาง **ImageService (`sharp`)** โดยอัตโนมัติ:

```text
Upload / External URL → Validate Magic Bytes & SSRF Guard → Auto-Rotate & Strip EXIF → Resize (512×512 & 256×256) → Convert to WebP (Q82) → Save UUID.webp
```

| รายการ | ค่ามาตรฐานของระบบ |
| :--- | :--- |
| **Output Format** | `WebP` (`Content-Type: image/webp`) |
| **Quality / Effort** | Quality `82`, Effort `5`, Alpha Quality `90` (รักษาพื้นหลังโปร่งใส) |
| **Profile Photo / Thumbnail** | สูงสุด `512 × 512 px` และ `256 × 256 px` (`withoutEnlargement: true`) |
| **Max Upload Size** | `10 MB` (`limitInputPixels: 40,000,000`) |
| **Supported Inputs** | `JPG`, `JPEG`, `PNG`, `WebP`, `HEIC`, `AVIF` |
| **Security** | ตรวจ File Signature (Magic Bytes), บล็อก SSRF (`localhost`/Private IP), ป้องกัน Path Traversal, Rate Limiting และลบไฟล์เก่าเฉพาะเมื่อไม่มีรายการอื่นอ้างอิง |

---

## โครงสร้างโปรเจกต์ (Modular Architecture)

โค้ดถูกแบ่งเป็นไฟล์ขนาดสั้นและแยกหน้าที่ชัดเจน (~40–200 บรรทัดต่อไฟล์) เพื่อความสะดวกในการบำรุงรักษา:

```text
thai-mp-registry/
├── docs/
│   ├── desktop-dashboard-v2.png       # ภาพหน้าจอหลักบน Desktop
│   ├── desktop-directory-v2.png       # ภาพทำเนียบรายชื่อบน Desktop
│   └── mobile-dashboard-v2.png        # ภาพหน้าจอ Mobile-First (390×844)
├── public/
│   ├── favicon.png                    # ไอคอนแท็บเบราว์เซอร์สี่เหลี่ยมจัตุรัส (128×128)
│   ├── hero-banner.webp               # ภาพแบนเนอร์อาคารรัฐสภา + ริบบิ้นไตรรงค์ (WebP)
│   ├── logo.webp                      # โลโก้ทางการของระบบ
│   └── uploads/                       # ที่จัดเก็บไฟล์รูปภาพ .webp ที่ผ่านการแปลงแล้ว
├── server/
│   ├── imageSecurity.ts               # ตรวจ Magic Bytes และป้องกัน SSRF
│   ├── imageService.ts                # ศูนย์กลางแปลงภาพเป็น WebP ด้วย Sharp และลบไฟล์ปลอดภัย
│   └── viteImagePlugin.ts             # Vite Middleware สำหรับ /api/images/* และ /uploads/*
├── src/
│   ├── component/
│   │   ├── form/
│   │   │   ├── MemberFormFields.tsx   # ช่องกรอกข้อมูลแบบ Responsive 1–3 คอลัมน์
│   │   │   └── ProfileImageUploader.tsx # กล่องอัปโหลดรูป + สถานะ WebP Pipeline
│   │   ├── modals/
│   │   │   ├── ImportModal.tsx        # Modal นำเข้าข้อมูล (ทั้งหมด / ตัวอย่าง / JSON) & ส่งออก
│   │   │   ├── MemberProfileModal.tsx # Modal แสดงประวัติและผลงานสมาชิกแบบละเอียด
│   │   │   └── SettingsModal.tsx      # Modal แสดงค่ามาตรฐาน WebP Pipeline
│   │   ├── ActionTiles.tsx            # ปุ่ม Action Cards 2 แถบ (เพิ่มสมาชิก / นำเข้าข้อมูล)
│   │   ├── HeroHeader.tsx             # แบนเนอร์ส่วนหัวพร้อมภาพอาคารรัฐสภา
│   │   ├── MemberCard.tsx             # การ์ดสมาชิก (แนวนอนบนมือถือ / แนวตั้งบน Desktop)
│   │   ├── MemberForm.tsx             # ตัวควบคุมฟอร์มลงทะเบียน/แก้ไข และเชื่อม WebP
│   │   ├── MemberList.tsx             # ทำเนียบรายชื่อ, ตัวกรองล่าสุด/เก่าสุด, ค้นหา, Pagination
│   │   ├── MobileBottomNav.tsx        # แถบเมนูนำทางตรึงด้านล่างสำหรับมือถือ
│   │   ├── PartyFilterDropdown.tsx    # Custom Dropdown พรรคการเมืองทั้งหมดจาก JSON
│   │   └── Sidebar.tsx                # แถบเมนูด้านซ้ายและ Mobile Drawer
│   ├── data/
│   │   └── mpsData.json               # ฐานข้อมูลสมาชิกสภาผู้แทนราษฎรจริง
│   ├── services/
│   │   └── imageService.ts            # Frontend Client เชื่อมต่อ API แปลงภาพ WebP
│   ├── types/
│   │   └── member.ts                  # Zod Validation Schema และ TypeScript Types
│   ├── utils/
│   │   └── dataLoader.ts              # โหลด / นำเข้า / ส่งออกข้อมูล และดึงรายชื่อพรรคทั้งหมด
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## การติดตั้งและใช้งาน (Getting Started)

```bash
# 1. ติดตั้ง Dependencies
npm install

# 2. รันโหมดพัฒนา (รวม API แปลงภาพ /api/images/* อัตโนมัติ)
npm run dev

# 3. Build สำหรับ Production
npm run build

# 4. พรีวิว Production Build
npm run preview
```

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend**: React 19, TypeScript 5.8, Vite 7, Tailwind CSS v4, Lucide React
- **Form & Validation**: React Hook Form, Zod
- **Image Processing**: Sharp (Node.js)
- **Deployment**: Vercel (`https://thai-mp-registry.vercel.app`)
