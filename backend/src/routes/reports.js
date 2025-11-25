const express = require('express');
const router = express.Router();
const { getDashboardStats, getChatAnalytics, getAIUsage } = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');

router.get('/dashboard', authenticate, requireAdmin, getDashboardStats);
router.get('/chat-analytics', authenticate, requireAdmin, getChatAnalytics);
router.get('/ai-usage', authenticate, requireAdmin, getAIUsage);

module.exports = router;

