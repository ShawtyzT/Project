# 🚀 Quick Start Guide - เชื่อมต่อ HeidiSQL

## ขั้นตอนด่วน (5 นาที)

### 1. เปิด HeidiSQL และเชื่อมต่อ

1. เปิด HeidiSQL
2. คลิก "New" → สร้าง Session:
   ```
   Hostname: localhost
   User: root
   Password: [password ของคุณ]
   Port: 3306
   ```
3. คลิก "Open"

### 2. สร้าง Database

1. ใน HeidiSQL: คลิก "File" → "Load SQL file"
2. เลือกไฟล์: `backend/database/schema.sql`
3. กด **F9** เพื่อ Execute
4. ตรวจสอบว่า database `onechat` ถูกสร้างแล้ว

### 3. ตั้งค่า Backend

1. สร้างไฟล์ `.env` ในโฟลเดอร์ `backend/`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=onechat
DB_PORT=3306

NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:8080

JWT_SECRET=change_this_to_random_string
JWT_EXPIRES_IN=24h
```

2. ติดตั้ง dependencies:
```bash
cd backend
npm install
```

3. ทดสอบการเชื่อมต่อ:
```bash
npm run test-db
```

ควรเห็น:
```
✅ Connected to MySQL database
✅ Connection successful!
✅ All tests passed!
```

4. รัน Backend:
```bash
npm run dev
```

### 4. ตรวจสอบ

เปิด browser: `http://localhost:3000/api/health`

ควรเห็น:
```json
{
  "status": "ok",
  "database": "connected"
}
```

---

## 🎯 Default Login

หลังจากรัน schema.sql:
- **Username:** `superadmin`
- **Email:** `admin@onechat.com`
- **Password:** `admin123`

⚠️ **เปลี่ยน password ทันที!**

---

## 📝 สร้าง SuperAdmin ใหม่

```bash
npm run create-admin <username> <email> <password>
```

ตัวอย่าง:
```bash
npm run create-admin admin admin@example.com mypassword123
```

---

## ❓ ปัญหาที่พบบ่อย

### Connection Refused
- ตรวจสอบว่า MySQL service ทำงานอยู่
- Windows: `services.msc` → MySQL

### Access Denied
- ตรวจสอบ username/password ใน `.env`
- ตรวจสอบ password ใน HeidiSQL

### Database doesn't exist
- รัน `schema.sql` อีกครั้งใน HeidiSQL

---

## 📚 ดูรายละเอียดเพิ่มเติม

- `HEIDISQL_SETUP.md` - คู่มือละเอียด
- `INSTALLATION.md` - คู่มือการติดตั้ง
- `README.md` - เอกสาร API

