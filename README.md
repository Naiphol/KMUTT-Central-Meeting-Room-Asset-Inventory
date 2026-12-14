# ระบบทะเบียนครุภัณฑ์ห้องประชุมส่วนกลาง มจธ. (พร้อมระบบฐานข้อมูล)

ชุดไฟล์นี้ประกอบด้วยหน้าเว็บแอปพลิเคชัน (`index.html`) และระบบฐานข้อมูลสำหรับใช้งานร่วมกันออนไลน์

## ทางเลือกที่ 1: รันเซิร์ฟเวอร์ + ฐานข้อมูล SQLite (`server.js`)
1. ติดตั้ง Node.js (เวอร์ชัน 18 ขึ้นไป)
2. เปิด Terminal ในโฟลเดอร์นี้ แล้วรันคำสั่ง:
   ```bash
   npm install
   npm start
   ```
3. เปิดเบราว์เซอร์ไปที่ `http://localhost:3000` (หรืออัปโหลดขึ้น Render / Railway / VPS เพื่อให้ใช้งานออนไลน์ได้ทุกที่)
4. ในหน้าแอป กดเมนู **ออนไลน์ • บันทึกอัตโนมัติ** แล้วใส่ URL:
   `https://<your-domain>/api/v1/sync` (หรือ `http://localhost:3000/api/v1/sync` เมื่อทดสอบในเครื่อง)

## ทางเลือกที่ 2: ใช้ฐานข้อมูลออนไลน์ฟรีด้วย Supabase (PostgreSQL)
1. สร้างโปรเจกต์ฟรีที่ [supabase.com](https://supabase.com)
2. เปิดเมนู **SQL Editor** แล้วสร้างตารางสำหรับซิงค์ข้อมูล:
   ```sql
   CREATE TABLE IF NOT EXISTS kmutt_inventory_state (
     id TEXT PRIMARY KEY,
     payload JSONB NOT NULL,
     updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```
3. เปิดหน้าเว็บ `index.html` (หรือโฮสต์บน Netlify Drop / GitHub Pages / Cloudflare Pages)
4. กดปุ่ม **ออนไลน์ • บันทึกอัตโนมัติ** -> เลือก **Supabase (PostgreSQL ออนไลน์)** -> ใส่ **Project URL** และ **Anon Key** แล้วกด **บันทึกและซิงค์ฐานข้อมูล**
