const { query } = require('../utils/database');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const stats = await query(`
      SELECT 
        (SELECT COUNT(*) FROM chats) as total_chats,
        (SELECT COUNT(*) FROM chats WHERE DATE(created_at) = CURDATE()) as new_chats_today,
        (SELECT COUNT(*) FROM chats WHERE status = 'resolved') as resolved_chats,
        (SELECT COUNT(*) FROM messages WHERE sender_type = 'ai') as ai_responses,
        (SELECT AVG(TIMESTAMPDIFF(MINUTE, created_at, resolved_at)) FROM chats WHERE resolved_at IS NOT NULL) as avg_response_time
    `);

    res.json({ stats: stats[0] });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
};

// Get chat analytics
const getChatAnalytics = async (req, res) => {
  try {
    const { startDate, endDate, companyId } = req.query;

    let sql = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count,
        channel
      FROM chats
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      sql += ' AND DATE(created_at) >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND DATE(created_at) <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY DATE(created_at), channel ORDER BY date DESC';

    const analytics = await query(sql, params);
    res.json({ analytics });
  } catch (error) {
    console.error('Get chat analytics error:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
};

// Get AI usage statistics
const getAIUsage = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let sql = `
      SELECT 
        DATE(created_at) as date,
        SUM(tokens_used) as total_tokens,
        COUNT(*) as usage_count
      FROM ai_usage
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      sql += ' AND DATE(created_at) >= ?';
      params.push(startDate);
    }

    if (endDate) {
      sql += ' AND DATE(created_at) <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY DATE(created_at) ORDER BY date DESC';

    const usage = await query(sql, params);

    const total = await query('SELECT SUM(tokens_used) as total FROM ai_usage WHERE 1=1' + 
      (startDate ? ' AND DATE(created_at) >= ?' : '') + 
      (endDate ? ' AND DATE(created_at) <= ?' : ''), 
      [startDate, endDate].filter(Boolean));

    res.json({ 
      usage,
      total: total[0].total || 0
    });
  } catch (error) {
    console.error('Get AI usage error:', error);
    res.status(500).json({ error: 'Failed to get AI usage' });
  }
};

module.exports = {
  getDashboardStats,
  getChatAnalytics,
  getAIUsage
};

