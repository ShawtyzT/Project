const axios = require('axios');
const { query } = require('../utils/database');

// Generate AI response using OpenAI API
const generateResponse = async (message, context = '', customerId = null) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    // Get AI prompt from database
    const prompts = await query(
      'SELECT content FROM ai_prompts WHERE category = ? ORDER BY created_at DESC LIMIT 1',
      ['general']
    );

    const systemPrompt = prompts.length > 0 
      ? prompts[0].content 
      : 'You are a helpful customer service assistant. Respond in Thai language.';

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${context}\n\nCustomer message: ${message}` }
        ],
        max_tokens: 500,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const aiResponse = response.data.choices[0].message.content;
    const tokensUsed = response.data.usage.total_tokens;

    // Save AI usage
    if (customerId) {
      await query(
        'INSERT INTO ai_usage (user_id, tokens_used, prompt_used, response_generated) VALUES (?, ?, ?, ?)',
        [null, tokensUsed, systemPrompt, aiResponse]
      );
    }

    return {
      response: aiResponse,
      tokensUsed
    };
  } catch (error) {
    console.error('AI Service error:', error);
    throw new Error('Failed to generate AI response');
  }
};

// Get templates
const getTemplates = async (category = null) => {
  try {
    let sql = 'SELECT * FROM templates WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY created_at DESC';

    return await query(sql, params);
  } catch (error) {
    console.error('Get templates error:', error);
    throw error;
  }
};

module.exports = {
  generateResponse,
  getTemplates
};

