const express = require('express');
const router = express.Router();
const { query } = require('../utils/database');
const { sanitize } = require('../utils/helpers');
const autoResponseService = require('../services/autoResponseService');
const { optionalAuth } = require('../middleware/auth');

// รับข้อความจากลูกค้า (ไม่ต้อง authenticate)
router.post('/:chatId/messages', optionalAuth, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content, customerId } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    // บันทึกข้อความจากลูกค้า
    const result = await query(
      'INSERT INTO messages (chat_id, sender_id, sender_type, content) VALUES (?, ?, ?, ?)',
      [chatId, customerId || null, 'customer', sanitize(content)]
    );

    // อัพเดทสถานะแชท
    await query('UPDATE chats SET status = ?, updated_at = NOW() WHERE id = ?', ['active', chatId]);

    const messages = await query('SELECT * FROM messages WHERE id = ?', [result.insertId]);

    // ตรวจสอบและส่งการตอบกลับอัตโนมัติ
    const { io } = require('../app');
    const adminId = req.user ? req.user.id : null;

    try {
      // แสดงสถานะการประมวลผล
      if (io) {
        io.emit('auto-response:processing', {
          chatId: chatId,
          message: 'กำลังประมวลผลการตอบกลับอัตโนมัติ...'
        });
      }

      const autoResponseResult = await autoResponseService.processCustomerMessage(
        chatId,
        content,
        adminId
      );

      if (autoResponseResult.processed && autoResponseResult.autoResponse) {
        // รอสักครู่เพื่อให้ดูเป็นธรรมชาติ
        setTimeout(() => {
          // ส่งข้อความตอบกลับอัตโนมัติผ่าน Socket.io แบบเรียลไทม์
          if (io) {
            io.emit('message:auto-response', {
              chatId: chatId,
              message: autoResponseResult.autoResponse,
              timestamp: new Date().toISOString()
            });
          }
        }, 1000);
      }
    } catch (autoError) {
      console.error('Auto-response error:', autoError);
      // ไม่ส่ง error กลับไป เพราะการส่งข้อความหลักสำเร็จแล้ว
    }

    // ส่งข้อความผ่าน Socket.io แบบเรียลไทม์
    if (io) {
      io.emit('message:new', {
        chatId: chatId,
        message: messages[0],
        timestamp: new Date().toISOString()
      });
    }

    res.status(201).json({ message: messages[0] });
  } catch (error) {
    console.error('Customer message error:', error);
    res.status(500).json({ error: 'Failed to send customer message' });
  }
});

module.exports = router;

