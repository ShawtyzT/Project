const { query } = require('../utils/database');

// Create notification
const createNotification = async (userId, type, title, message) => {
  try {
    const result = await query(
      'INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)',
      [userId, type, title, message]
    );
    return result.insertId;
  } catch (error) {
    console.error('Create notification error:', error);
    throw error;
  }
};

// Get user notifications
const getUserNotifications = async (userId, limit = 20) => {
  try {
    const notifications = await query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [userId, limit]
    );
    return notifications;
  } catch (error) {
    console.error('Get notifications error:', error);
    throw error;
  }
};

// Mark notification as read
const markAsRead = async (notificationId, userId) => {
  try {
    await query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [notificationId, userId]
    );
  } catch (error) {
    console.error('Mark as read error:', error);
    throw error;
  }
};

// Mark all as read
const markAllAsRead = async (userId) => {
  try {
    await query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
  } catch (error) {
    console.error('Mark all as read error:', error);
    throw error;
  }
};

// Delete notification
const deleteNotification = async (notificationId, userId) => {
  try {
    await query(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [notificationId, userId]
    );
  } catch (error) {
    console.error('Delete notification error:', error);
    throw error;
  }
};

// Get unread count
const getUnreadCount = async (userId) => {
  try {
    const result = await query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    return result[0].count;
  } catch (error) {
    console.error('Get unread count error:', error);
    return 0;
  }
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount
};

