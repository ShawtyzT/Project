const express = require('express');
const router = express.Router();
const autoResponseService = require('../services/autoResponseService');
const { authenticate } = require('../middleware/auth');

// วิเคราะห์ข้อความและดูว่าจะตอบกลับอะไร
router.post('/analyze', authenticate, async (req, res) => {
  try {
    const { message, chatId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const analysis = await autoResponseService.analyzeAdminMessage(message, chatId || null);

    res.json({ analysis });
  } catch (error) {
    console.error('Analyze message error:', error);
    res.status(500).json({ error: 'Failed to analyze message' });
  }
});

// ส่งการตอบกลับอัตโนมัติ
router.post('/send', authenticate, async (req, res) => {
  try {
    const { chatId, response } = req.body;

    if (!chatId || !response) {
      return res.status(400).json({ error: 'Chat ID and response are required' });
    }

    const result = await autoResponseService.sendAutoResponse(chatId, response, null);

    // ส่งผ่าน Socket.io
    const { io } = require('../app');
    if (io) {
      io.emit('message:auto-response', {
        chatId: chatId,
        message: result,
        timestamp: new Date().toISOString()
      });
    }

    res.json({ success: true, result });
  } catch (error) {
    console.error('Send auto response error:', error);
    res.status(500).json({ error: 'Failed to send auto response' });
  }
});

// ดึง rules ทั้งหมด
router.get('/rules', authenticate, (req, res) => {
  try {
    const rules = autoResponseService.getAllRules();
    res.json({ rules });
  } catch (error) {
    console.error('Get rules error:', error);
    res.status(500).json({ error: 'Failed to get rules' });
  }
});

// เพิ่ม rule ใหม่
router.post('/rules', authenticate, (req, res) => {
  try {
    const { keywords, responses, priority } = req.body;

    if (!keywords || !responses) {
      return res.status(400).json({ error: 'Keywords and responses are required' });
    }

    autoResponseService.addResponseRule(keywords, responses, priority || 3);

    res.json({ success: true, message: 'Rule added successfully' });
  } catch (error) {
    console.error('Add rule error:', error);
    res.status(500).json({ error: 'Failed to add rule' });
  }
});

// อัพเดท rule
router.put('/rules/:index', authenticate, (req, res) => {
  try {
    const { index } = req.params;
    const { keywords, responses, priority } = req.body;

    if (!keywords || !responses) {
      return res.status(400).json({ error: 'Keywords and responses are required' });
    }

    autoResponseService.updateResponseRule(parseInt(index), keywords, responses, priority);

    res.json({ success: true, message: 'Rule updated successfully' });
  } catch (error) {
    console.error('Update rule error:', error);
    res.status(500).json({ error: 'Failed to update rule' });
  }
});

// ลบ rule
router.delete('/rules/:index', authenticate, (req, res) => {
  try {
    const { index } = req.params;

    autoResponseService.removeResponseRule(parseInt(index));

    res.json({ success: true, message: 'Rule removed successfully' });
  } catch (error) {
    console.error('Remove rule error:', error);
    res.status(500).json({ error: 'Failed to remove rule' });
  }
});

module.exports = router;

