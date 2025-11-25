const { query, transaction } = require('../utils/database');
const { paginate, sanitize } = require('../utils/helpers');

// Get all chats
const getChats = async (req, res) => {
  try {
    const { status, channel, page = 1, limit = 20 } = req.query;
    const { offset, limit: limitNum } = paginate(parseInt(page), parseInt(limit));

    let sql = `
      SELECT c.*, 
             cu.name as customer_name, 
             cu.email as customer_email,
             u.username as agent_name
      FROM chats c
      LEFT JOIN customers cu ON c.customer_id = cu.id
      LEFT JOIN users u ON c.assigned_agent_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND c.status = ?';
      params.push(status);
    }

    if (channel) {
      sql += ' AND c.channel = ?';
      params.push(channel);
    }

    // Filter by company if not superadmin
    if (req.user.role !== 'superadmin' && req.user.company_id) {
      sql += ' AND cu.company_id = ?';
      params.push(req.user.company_id);
    }

    sql += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const chats = await query(sql, params);

    res.json({ chats });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ error: 'Failed to get chats' });
  }
};

// Get chat by ID
const getChatById = async (req, res) => {
  try {
    const { id } = req.params;

    const chats = await query(
      `SELECT c.*, 
              cu.name as customer_name, 
              cu.email as customer_email,
              cu.phone as customer_phone,
              u.username as agent_name
       FROM chats c
       LEFT JOIN customers cu ON c.customer_id = cu.id
       LEFT JOIN users u ON c.assigned_agent_id = u.id
       WHERE c.id = ?`,
      [id]
    );

    if (chats.length === 0) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    res.json({ chat: chats[0] });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({ error: 'Failed to get chat' });
  }
};

// Create new chat
const createChat = async (req, res) => {
  try {
    const { customerId, channel, initialMessage } = req.body;

    const result = await query(
      'INSERT INTO chats (customer_id, channel, status) VALUES (?, ?, ?)',
      [customerId, channel, 'new']
    );

    const chatId = result.insertId;

    // Add initial message if provided
    if (initialMessage) {
      await query(
        'INSERT INTO messages (chat_id, sender_id, sender_type, content) VALUES (?, ?, ?, ?)',
        [chatId, customerId, 'customer', sanitize(initialMessage)]
      );
    }

    const chats = await query('SELECT * FROM chats WHERE id = ?', [chatId]);

    res.status(201).json({ chat: chats[0] });
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ error: 'Failed to create chat' });
  }
};

// Update chat status
const updateChatStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await query('UPDATE chats SET status = ?, updated_at = NOW() WHERE id = ?', [status, id]);

    if (status === 'resolved' || status === 'completed') {
      await query('UPDATE chats SET resolved_at = NOW() WHERE id = ?', [id]);
    }

    const chats = await query('SELECT * FROM chats WHERE id = ?', [id]);

    res.json({ chat: chats[0] });
  } catch (error) {
    console.error('Update chat status error:', error);
    res.status(500).json({ error: 'Failed to update chat status' });
  }
};

// Get chat messages
const getChatMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const { offset, limit: limitNum } = paginate(parseInt(page), parseInt(limit));

    const messages = await query(
      `SELECT m.*, u.username as sender_name
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id
       WHERE m.chat_id = ?
       ORDER BY m.created_at ASC
       LIMIT ? OFFSET ?`,
      [id, limitNum, offset]
    );

    res.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

// Send message
const sendMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, type = 'admin', templateId } = req.body;

    const result = await query(
      'INSERT INTO messages (chat_id, sender_id, sender_type, content, message_type, template_id) VALUES (?, ?, ?, ?, ?, ?)',
      [id, req.user.id, type, sanitize(content), templateId ? 'template' : 'text', templateId || null]
    );

    // Update chat status to active
    await query('UPDATE chats SET status = ?, updated_at = NOW() WHERE id = ?', ['active', id]);

    const messages = await query('SELECT * FROM messages WHERE id = ?', [result.insertId]);

    // ตรวจสอบและส่งการตอบกลับอัตโนมัติถ้าเป็นข้อความจากลูกค้า
    if (type === 'customer' && content) {
      const autoResponseService = require('../services/autoResponseService');
      const { io } = require('../app');
      
      try {
        // แสดงสถานะการประมวลผล
        if (io) {
          io.emit('auto-response:processing', {
            chatId: id,
            message: 'กำลังประมวลผลการตอบกลับอัตโนมัติ...'
          });
        }

        const autoResponseResult = await autoResponseService.processCustomerMessage(
          id,
          content,
          req.user ? req.user.id : null
        );

        if (autoResponseResult.processed && autoResponseResult.autoResponse) {
          // รอสักครู่เพื่อให้ดูเป็นธรรมชาติ
          setTimeout(() => {
            // ส่งข้อความตอบกลับอัตโนมัติผ่าน Socket.io แบบเรียลไทม์
            if (io) {
              io.emit('message:auto-response', {
                chatId: id,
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
    }
    
    // ตรวจสอบและส่งการตอบกลับอัตโนมัติถ้าเป็นข้อความจากแอดมิน (สำหรับกรณีพิเศษ)
    if (type === 'admin' && content) {
      const autoResponseService = require('../services/autoResponseService');
      const { io } = require('../app');
      
      try {
        // แสดงสถานะการประมวลผล
        if (io) {
          io.emit('auto-response:processing', {
            chatId: id,
            message: 'กำลังประมวลผลการตอบกลับอัตโนมัติ...'
          });
        }

        const autoResponseResult = await autoResponseService.processAdminMessage(
          id,
          content,
          req.user.id
        );

        if (autoResponseResult.processed && autoResponseResult.autoResponse) {
          // รอสักครู่เพื่อให้ดูเป็นธรรมชาติ
          setTimeout(() => {
            // ส่งข้อความตอบกลับอัตโนมัติผ่าน Socket.io แบบเรียลไทม์
            if (io) {
              io.emit('message:auto-response', {
                chatId: id,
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
    }

    // ส่งข้อความผ่าน Socket.io แบบเรียลไทม์
    const { io } = require('../app');
    if (io) {
      io.emit('message:new', {
        chatId: id,
        message: messages[0],
        timestamp: new Date().toISOString()
      });
    }

    res.status(201).json({ message: messages[0] });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

module.exports = {
  getChats,
  getChatById,
  createChat,
  updateChatStatus,
  getChatMessages,
  sendMessage
};

