const { query } = require('../config/db');

/**
 * Get Admin Dashboard KPIs & Quick Summary
 */
async function getDashboard(req, res) {
  try {
    const totalUsers = (await query('SELECT COUNT(*) as count FROM users')).rows[0].count;
    const totalLost = (await query('SELECT COUNT(*) as count FROM items WHERE item_type = "LOST"')).rows[0].count;
    const totalFound = (await query('SELECT COUNT(*) as count FROM items WHERE item_type = "FOUND"')).rows[0].count;
    const activeMatches = (await query('SELECT COUNT(*) as count FROM matches WHERE status = "ACTIVE"')).rows[0].count;
    const strongMatches = (await query('SELECT COUNT(*) as count FROM matches WHERE match_level = "Strong Match"')).rows[0].count;
    const pendingClaims = (await query('SELECT COUNT(*) as count FROM claims WHERE status = "PENDING" OR status = "UNDER REVIEW"')).rows[0].count;
    const approvedClaims = (await query('SELECT COUNT(*) as count FROM claims WHERE status = "APPROVED"')).rows[0].count;
    const recoveredItems = (await query('SELECT COUNT(*) as count FROM items WHERE status IN ("RECOVERED", "RETURNED")')).rows[0].count;
    const urgentItems = (await query('SELECT COUNT(*) as count FROM items WHERE is_urgent = 1 AND status NOT IN ("RECOVERED", "RETURNED", "CLOSED")')).rows[0].count;

    // Recent reports
    const recentReports = (await query(`
      SELECT i.*, u.name as reporter_name
      FROM items i JOIN users u ON i.user_id = u.user_id
      ORDER BY i.created_at DESC LIMIT 6
    `)).rows;

    // Urgent items priority queue
    const urgentQueue = (await query(`
      SELECT i.*, u.name as reporter_name
      FROM items i JOIN users u ON i.user_id = u.user_id
      WHERE i.is_urgent = 1 AND i.status NOT IN ("RECOVERED", "RETURNED", "CLOSED")
      ORDER BY i.created_at DESC LIMIT 6
    `)).rows;

    // Active claims review queue
    const claimsQueue = (await query(`
      SELECT c.*, i.item_name, i.item_type, u.name as claimant_name
      FROM claims c
      JOIN items i ON c.item_id = i.item_id
      JOIN users u ON c.claimant_id = u.user_id
      WHERE c.status IN ('PENDING', 'UNDER REVIEW')
      ORDER BY c.created_at DESC LIMIT 6
    `)).rows;

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalLost,
        totalFound,
        activeMatches,
        strongMatches,
        pendingClaims,
        approvedClaims,
        recoveredItems,
        urgentItems,
        recoveryRate: totalLost > 0 ? Math.round((recoveredItems / (totalLost + totalFound)) * 100) : 0
      },
      recentReports,
      urgentQueue,
      claimsQueue
    });

  } catch (err) {
    console.error('Admin Dashboard Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve admin dashboard stats.' });
  }
}

/**
 * Get Analytics with Date Range Filtering
 * Filters: Today, Last 7 days, Last 30 days, Last 6 months, Custom Range
 */
async function getAnalytics(req, res) {
  try {
    const { range = '30d', startDate, endDate } = req.query;

    let dateFilterSql = '';
    const params = [];

    if (range === 'today') {
      dateFilterSql = ` WHERE created_at >= date('now', 'start of day')`;
    } else if (range === '7d') {
      dateFilterSql = ` WHERE created_at >= date('now', '-7 days')`;
    } else if (range === '30d') {
      dateFilterSql = ` WHERE created_at >= date('now', '-30 days')`;
    } else if (range === '6m') {
      dateFilterSql = ` WHERE created_at >= date('now', '-6 months')`;
    } else if (range === 'custom' && startDate && endDate) {
      dateFilterSql = ` WHERE created_at BETWEEN ? AND ?`;
      params.push(startDate, endDate);
    }

    // 1. Lost vs Found Items breakdown
    const lostVsFound = (await query(`
      SELECT item_type, COUNT(*) as count FROM items ${dateFilterSql} GROUP BY item_type
    `, params)).rows;

    // 2. Items by Category
    const categoryStats = (await query(`
      SELECT category, COUNT(*) as count FROM items ${dateFilterSql} GROUP BY category ORDER BY count DESC
    `, params)).rows;

    // 3. Match Confidence Level Distribution
    const matchConfidence = (await query(`
      SELECT match_level, COUNT(*) as count FROM matches ${dateFilterSql} GROUP BY match_level
    `, params)).rows;

    // 4. Claims Status Distribution
    const claimStatusStats = (await query(`
      SELECT status, COUNT(*) as count FROM claims ${dateFilterSql} GROUP BY status
    `, params)).rows;

    // 5. Location-wise Reports
    const locationStats = (await query(`
      SELECT location, COUNT(*) as count FROM items ${dateFilterSql} GROUP BY location ORDER BY count DESC LIMIT 8
    `, params)).rows;

    // 6. Recovery Summary
    const totalReports = (await query(`SELECT COUNT(*) as count FROM items ${dateFilterSql}`, params)).rows[0].count;
    const recoveredCount = (await query(`SELECT COUNT(*) as count FROM items ${dateFilterSql ? dateFilterSql + ' AND' : 'WHERE'} status IN ('RECOVERED', 'RETURNED')`, params)).rows[0].count;
    const urgentCount = (await query(`SELECT COUNT(*) as count FROM items ${dateFilterSql ? dateFilterSql + ' AND' : 'WHERE'} is_urgent = 1`, params)).rows[0].count;
    const avgScoreRes = (await query(`SELECT AVG(total_score) as avg_score FROM matches ${dateFilterSql}`, params)).rows;
    const avgMatchScore = avgScoreRes[0]?.avg_score ? Math.round(avgScoreRes[0].avg_score) : 91;

    return res.json({
      success: true,
      range,
      analytics: {
        totalReports,
        recoveredCount,
        recoveryRate: totalReports > 0 ? Math.round((recoveredCount / totalReports) * 100) : 0,
        urgentCount,
        avgMatchScore,
        lostVsFound,
        categoryStats,
        matchConfidence,
        claimStatusStats,
        locationStats
      }
    });

  } catch (err) {
    console.error('Analytics Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve analytics data.' });
  }
}

/**
 * Manage All Users
 */
async function getUsers(req, res) {
  try {
    const users = await query('SELECT user_id, name, email, phone, student_staff_id, role, status, created_at FROM users ORDER BY user_id ASC');
    return res.json({ success: true, count: users.rows.length, users: users.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load users.' });
  }
}

/**
 * Update User Role or Status
 */
async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { role, status } = req.body;

    if (role) await query('UPDATE users SET role = ? WHERE user_id = ?', [role, id]);
    if (status) await query('UPDATE users SET status = ? WHERE user_id = ?', [status, id]);

    return res.json({ success: true, message: 'User updated successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
}

module.exports = {
  getDashboard,
  getAnalytics,
  getUsers,
  updateUser
};
