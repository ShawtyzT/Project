const express = require('express');
const router = express.Router();
const { generateResponse, getTemplates } = require('../services/aiService');
const { authenticate } = require('../middleware/auth');

router.post('/generate-response', authenticate, async (req, res) => {
  try {
    const { message, context, customerId } = req.body;
    const result = await generateResponse(message, context, customerId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/templates', authenticate, async (req, res) => {
  try {
    const { category } = req.query;
    const templates = await getTemplates(category);
    res.json({ templates });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get templates' });
  }
});

module.exports = router;

