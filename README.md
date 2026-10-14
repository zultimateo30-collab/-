# ASTERFALL Online — คู่มือเปิดเกมออนไลน์

โฟลเดอร์นี้คือเกม + เซิร์ฟเวอร์ครบชุด เมื่ออัปขึ้นโฮสต์แล้ว ใครเปิดลิงก์ก็เล่นได้และเห็นกันแบบเรียลไทม์

## วิธีที่ 1: Render.com (ฟรี แนะนำ)
1. สมัคร GitHub (github.com) แล้วสร้าง repository ใหม่ (New repository)
2. กด "uploading an existing file" แล้วลากไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้นไป (server.js, package.json, render.yaml, โฟลเดอร์ public) ห้ามอัปโฟลเดอร์ node_modules
3. สมัคร render.com ด้วยบัญชี GitHub แล้วกด New → Web Service เลือก repository นี้
   (หรือ New → Blueprint ถ้าอยากให้อ่านค่าจาก render.yaml อัตโนมัติ)
4. ตั้งค่า: Runtime = Node, Build Command = `npm install`, Start Command = `npm start`, Plan = Free
5. รอ build เสร็จ จะได้ลิงก์ เช่น https://9an1u1niuk.onrender.com ส่งให้เพื่อนได้เลย

หมายเหตุ: แพ็กเกจฟรีของ Render จะหลับเมื่อไม่มีคนเข้าสักพัก เปิดครั้งแรกอาจรอประมาณ 1 นาที ถ้าอยากให้ตื่นตลอดต้องใช้แพ็กเกจเสียเงิน

## วิธีที่ 2: Replit
สร้าง Repl แบบ Node.js อัปโหลดไฟล์ทั้งหมด รัน `npm install` แล้วกด Run (ใช้ Deploy ของ Replit เพื่อได้ลิงก์ถาวร ซึ่งอาจมีค่าใช้จ่าย)

## ทดสอบในเครื่องตัวเอง
```
npm install
npm start
```
เปิด http://localhost:8080 ในหลายแท็บเพื่อดูผู้เล่นหลายคน

## อัปเดตเกมภายหลัง
- เกมทั้งหมดอยู่ในไฟล์เดียว: `public/index.html` แก้ไฟล์นี้แล้วอัปขึ้น GitHub ทับ Render จะ deploy ใหม่เอง
- ผู้เล่นที่เปิดค้างอยู่ต้องรีเฟรชหน้า ความคืบหน้าในเกมเก็บในเบราว์เซอร์ของแต่ละคน ไม่หายเมื่อเราอัปเดต
- อยากให้ฉัน (Claude) ช่วยแก้ ส่งไฟล์ index.html เวอร์ชันล่าสุดกลับมาในแชทได้

## ความปลอดภัยที่ใส่ไว้แล้ว
เซิร์ฟเวอร์กรองข้อความ/ชื่อผู้เล่น (กัน HTML แทรก), จำกัดขนาดและความถี่ข้อความ และจำกัด 200 คนพร้อมกัน

## โครงสร้างโค้ด (สำหรับนักพัฒนา)
- `public/index.html` — ตัวเกมหลัก (ไฟล์เดียว)
- `src/ast-systems.js` — ระบบตามคู่มือระบบ: ตีบวก +1~+10, Sub-stat, รีโรลล็อกช่อง, ย่อยอุปกรณ์/Astral Dust, คริติคอล, ภาษีตลาด, UI (Hotbar คูลดาวน์, แท็บแชท, วงล้ออีโมต, เทียบค่าพลัง)
- `src/ast-story.js` — เนื้อเรื่อง Aethelgard: บทสนทนา, เควสหลัก 3 ฉากจบ, เควสรอง Bellmaker's Lament, ภารกิจรายวัน, World Bible, ดันเจี้ยน Grand Bell Tower 4 ชั้น + บอส Aurelius
- แก้ไฟล์ใน `src/` แล้วรัน `python3 tools/build.py` เพื่อรวมเข้า `public/index.html` ก่อน push
