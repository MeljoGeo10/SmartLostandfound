const { query } = require('../config/db');

/**
 * Get user notifications
 */
async function getNotifications(req, res) {
  try {
    const notifs = await query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.user_id]
    );
    const unreadCount = await query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
      [req.user.user_id]
    );

    return res.json({
      success: true,
      unread_count: unreadCount.rows[0].count,
      notifications: notifs.rows
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve notifications.' });
  }
}

/**
 * Mark notification as read
 */
async function markNotificationAsRead(req, res) {
  try {
    const { id } = req.params;
    await query('UPDATE notifications SET is_read = 1 WHERE notification_id = ? AND user_id = ?', [id, req.user.user_id]);
    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
}

module.exports = {
  getNotifications,
  markNotificationAsRead
};
