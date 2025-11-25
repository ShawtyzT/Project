const express = require('express');
const router = express.Router();
const { 
  getChats, 
  getChatById, 
  createChat, 
  updateChatStatus, 
  getChatMessages, 
  sendMessage 
} = require('../controllers/chatController');
const { authenticate } = require('../middleware/auth');
const { validateChat, validateMessage } = require('../middleware/validation');

router.get('/', authenticate, getChats);
router.get('/:id', authenticate, getChatById);
router.post('/', authenticate, validateChat, createChat);
router.put('/:id/status', authenticate, updateChatStatus);
router.get('/:id/messages', authenticate, getChatMessages);
router.post('/:id/messages', authenticate, validateMessage, sendMessage);

module.exports = router;

