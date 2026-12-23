const { query } = require('../config/db');
const { runMatchingProcessForItem } = require('../services/aiMatchingService');

/**
 * Get matches for a specific item
 */
async function getMatchesByItemId(req, res) {
  try {
    const { itemId } = req.params;
    const matchesRes = await query(`
      SELECT m.*, 
        l.item_name as lost_name, l.category as lost_category, l.color as lost_color, l.brand as lost_brand, l.location as lost_location, l.date as lost_date, l.image_url as lost_image, l.status as lost_status,
        f.item_name as found_name, f.category as found_category, f.color as found_color, f.brand as found_brand, f.location as found_location, f.date as found_date, f.image_url as found_image, f.status as found_status
      FROM matches m
      JOIN items l ON m.lost_item_id = l.item_id
      JOIN items f ON m.found_item_id = f.item_id
      WHERE m.lost_item_id = ? OR m.found_item_id = ?
      ORDER BY m.total_score DESC
    `, [itemId, itemId]);

    return res.json({ success: true, count: matchesRes.rows.length, matches: matchesRes.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve item matches.' });
  }
}

/**
 * Get all active matches for user or admin match dashboard
 */
async function getAllMatches(req, res) {
  try {
    const { level, status, limit = 50 } = req.query;
    let sql = `
      SELECT m.*, 
        l.item_name as lost_name, l.category as lost_category, l.color as lost_color, l.brand as lost_brand, l.location as lost_location, l.date as lost_date, l.image_url as lost_image, l.is_urgent as lost_urgent,
        f.item_name as found_name, f.category as found_category, f.color as found_color, f.brand as found_brand, f.location as found_location, f.date as found_date, f.image_url as found_image, f.is_urgent as found_urgent
      FROM matches m
      JOIN items l ON m.lost_item_id = l.item_id
      JOIN items f ON m.found_item_id = f.item_id
      WHERE 1=1
    `;
    const params = [];

    if (level && level !== 'ALL') {
      sql += ` AND m.match_level = ?`;
      params.push(level);
    }

    if (status && status !== 'ALL') {
      sql += ` AND m.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY m.total_score DESC LIMIT ?`;
    params.push(parseInt(limit));

    const result = await query(sql, params);
    return res.json({ success: true, count: result.rows.length, matches: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve matches.' });
  }
}

/**
 * Manually trigger AI re-matching process
 */
async function triggerRematch(req, res) {
  try {
    const { itemId } = req.body;
    if (!itemId) {
      return res.status(400).json({ success: false, message: 'Item ID is required.' });
    }

    const itemRes = await query('SELECT * FROM items WHERE item_id = ?', [itemId]);
    if (itemRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = itemRes.rows[0];
    const newMatches = await runMatchingProcessForItem(item);

    return res.json({
      success: true,
      message: `AI re-matching completed. Evaluated and generated ${newMatches.length} matches.`,
      matches: newMatches
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Re-matching process failed.' });
  }
}

module.exports = {
  getMatchesByItemId,
  getAllMatches,
  triggerRematch
};
