-- Migration: เพิ่มคอลัมน์ is_auto_response ในตาราง messages
-- สำหรับระบุว่าข้อความเป็นการตอบกลับอัตโนมัติหรือไม่

USE onechat;

-- เพิ่มคอลัมน์ is_auto_response
ALTER TABLE messages 
ADD COLUMN is_auto_response BOOLEAN DEFAULT FALSE AFTER message_type;

-- เพิ่ม index สำหรับค้นหาข้อความตอบกลับอัตโนมัติ
ALTER TABLE messages 
ADD INDEX idx_auto_response (is_auto_response);

-- อัพเดท sender_type เพื่อรองรับ 'system'
ALTER TABLE messages 
MODIFY COLUMN sender_type ENUM('admin', 'customer', 'ai', 'system') NOT NULL;

