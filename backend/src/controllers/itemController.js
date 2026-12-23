const { query } = require('../config/db');
const { runMatchingProcessForItem } = require('../services/aiMatchingService');

/**
 * Report a LOST item
 */
async function reportLostItem(req, res) {
  try {
    const {
      item_name, category, description, brand, color, model, serial_number,
      date, time, location, contact_preference, is_urgent, verification_questions
    } = req.body;

    // Validation
    if (!item_name || !category || !description || !color || !date || !location) {
      return res.status(400).json({ success: false, message: 'Please complete all required fields (Name, Category, Description, Color, Date, Location).' });
    }

    const image_url = req.file ? `/uploads/${req.file.filename}` : '/uploads/demo_iphone14.jpg';
    const urgentFlag = (is_urgent === 'true' || is_urgent === true || is_urgent === 1) ? 1 : 0;

    const insertRes = await query(`
      INSERT INTO items (
        user_id, item_type, item_name, category, description, brand, color, model,
        serial_number, date, time, location, image_url, contact_preference, is_urgent, status
      ) VALUES (?, 'LOST', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'REPORTED')
    `, [
      req.user.user_id, item_name.trim(), category.trim(), description.trim(),
      brand ? brand.trim() : '', color.trim(), model ? model.trim() : '',
      serial_number ? serial_number.trim() : '', date, time || '12:00',
      location.trim(), image_url, contact_preference || 'EMAIL', urgentFlag
    ]);

    const itemId = insertRes.insertId || (await query('SELECT item_id FROM items WHERE user_id = ? ORDER BY item_id DESC LIMIT 1', [req.user.user_id])).rows[0].item_id;

    // Save Ownership Verification Questions if provided
    if (verification_questions) {
      let vqList = [];
      try {
        vqList = typeof verification_questions === 'string' ? JSON.parse(verification_questions) : verification_questions;
      } catch (e) {
        vqList = [];
      }
      if (Array.isArray(vqList)) {
        for (const vq of vqList) {
          if (vq.question && vq.answer) {
            await query(`
              INSERT INTO verification_questions (item_id, question, correct_answer)
              VALUES (?, ?, ?)
            `, [itemId, vq.question.trim(), vq.answer.trim()]);
          }
        }
      }
    }

    // Retrieve inserted item
    const newItem = (await query('SELECT * FROM items WHERE item_id = ?', [itemId])).rows[0];

    // Trigger AI Matching Engine against existing FOUND items
    const matches = await runMatchingProcessForItem(newItem);

    return res.status(201).json({
      success: true,
      message: 'Lost item report submitted successfully! AI matching process executed.',
      item: newItem,
      matches_found: matches.length,
      possible_matches: matches
    });

  } catch (err) {
    console.error('Report Lost Item Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit lost item report.' });
  }
}

/**
 * Report a FOUND item
 */
async function reportFoundItem(req, res) {
  try {
    const {
      item_name, category, description, brand, color, model, serial_number,
      date, time, location, contact_preference, is_urgent
    } = req.body;

    if (!item_name || !category || !description || !color || !date || !location) {
      return res.status(400).json({ success: false, message: 'Please complete all required fields.' });
    }

    const image_url = req.file ? `/uploads/${req.file.filename}` : '/uploads/demo_found_iphone.jpg';
    const urgentFlag = (is_urgent === 'true' || is_urgent === true || is_urgent === 1) ? 1 : 0;

    const insertRes = await query(`
      INSERT INTO items (
        user_id, item_type, item_name, category, description, brand, color, model,
        serial_number, date, time, location, image_url, contact_preference, is_urgent, status
      ) VALUES (?, 'FOUND', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'REPORTED')
    `, [
      req.user.user_id, item_name.trim(), category.trim(), description.trim(),
      brand ? brand.trim() : '', color.trim(), model ? model.trim() : '',
      serial_number ? serial_number.trim() : '', date, time || '12:00',
      location.trim(), image_url, contact_preference || 'EMAIL', urgentFlag
    ]);

    const itemId = insertRes.insertId || (await query('SELECT item_id FROM items WHERE user_id = ? ORDER BY item_id DESC LIMIT 1', [req.user.user_id])).rows[0].item_id;
    const newItem = (await query('SELECT * FROM items WHERE item_id = ?', [itemId])).rows[0];

    // Trigger AI Matching Engine against existing LOST items
    const matches = await runMatchingProcessForItem(newItem);

    return res.status(201).json({
      success: true,
      message: 'Found item report submitted successfully! AI matching process executed.',
      item: newItem,
      matches_found: matches.length,
      possible_matches: matches
    });

  } catch (err) {
    console.error('Report Found Item Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit found item report.' });
  }
}

/**
 * Get items list with full search, category, status, and urgent filters
 */
async function getItems(req, res) {
  try {
    const { search, category, item_type, status, is_urgent, color, brand, user_id, page = 1, limit = 20 } = req.query;

    let sql = `SELECT i.*, u.name as reporter_name, u.email as reporter_email FROM items i JOIN users u ON i.user_id = u.user_id WHERE 1=1`;
    const params = [];

    if (search) {
      sql += ` AND (i.item_name LIKE ? OR i.description LIKE ? OR i.brand LIKE ? OR i.location LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    if (category && category !== 'ALL') {
      sql += ` AND i.category = ?`;
      params.push(category);
    }

    if (item_type && item_type !== 'ALL') {
      sql += ` AND i.item_type = ?`;
      params.push(item_type);
    }

    if (status && status !== 'ALL') {
      sql += ` AND i.status = ?`;
      params.push(status);
    }

    if (is_urgent === 'true' || is_urgent === '1') {
      sql += ` AND i.is_urgent = 1`;
    }

    if (user_id) {
      sql += ` AND i.user_id = ?`;
      params.push(user_id);
    }

    // Sort urgent items first, then newest reports
    sql += ` ORDER BY i.is_urgent DESC, i.created_at DESC`;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await query(sql, params);

    return res.json({
      success: true,
      count: result.rows.length,
      items: result.rows
    });
  } catch (err) {
    console.error('Get Items Error:', err);
    return res.status(500).json({ success: false, message: 'Error retrieving items list.' });
  }
}

/**
 * Get single item details by ID (Hides private verification answers from normal users!)
 */
async function getItemById(req, res) {
  try {
    const itemId = req.params.id;
    const itemRes = await query(`
      SELECT i.*, u.name as reporter_name, u.email as reporter_email, u.phone as reporter_phone
      FROM items i JOIN users u ON i.user_id = u.user_id
      WHERE i.item_id = ?
    `, [itemId]);

    if (itemRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = itemRes.rows[0];

    // Fetch Verification Questions (ONLY questions, NOT correct answers for normal public users)
    const isAdminOrOwner = req.user && (req.user.role === 'ADMIN' || req.user.role === 'STAFF' || req.user.user_id === item.user_id);

    let vqSql = isAdminOrOwner
      ? `SELECT question_id, question, correct_answer FROM verification_questions WHERE item_id = ?`
      : `SELECT question_id, question FROM verification_questions WHERE item_id = ?`;

    const vqRes = await query(vqSql, [itemId]);

    // Fetch matches for this item
    const matchesRes = await query(`
      SELECT m.*, 
        i_lost.item_name as lost_name, i_lost.image_url as lost_image, i_lost.category as lost_category,
        i_found.item_name as found_name, i_found.image_url as found_image, i_found.category as found_category
      FROM matches m
      JOIN items i_lost ON m.lost_item_id = i_lost.item_id
      JOIN items i_found ON m.found_item_id = i_found.item_id
      WHERE m.lost_item_id = ? OR m.found_item_id = ?
      ORDER BY m.total_score DESC
    `, [itemId, itemId]);

    return res.json({
      success: true,
      item,
      verification_questions: vqRes.rows,
      matches: matchesRes.rows
    });

  } catch (err) {
    console.error('Get Item By ID Error:', err);
    return res.status(500).json({ success: false, message: 'Error loading item details.' });
  }
}

/**
 * Update item status or details
 */
async function updateItem(req, res) {
  try {
    const itemId = req.params.id;
    const { status, is_urgent, description } = req.body;

    const existing = await query('SELECT * FROM items WHERE item_id = ?', [itemId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = existing.rows[0];
    if (req.user.role !== 'ADMIN' && req.user.role !== 'STAFF' && req.user.user_id !== item.user_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to edit this item.' });
    }

    if (status) await query('UPDATE items SET status = ? WHERE item_id = ?', [status, itemId]);
    if (is_urgent !== undefined) await query('UPDATE items SET is_urgent = ? WHERE item_id = ?', [is_urgent ? 1 : 0, itemId]);
    if (description) await query('UPDATE items SET description = ? WHERE item_id = ?', [description, itemId]);

    return res.json({ success: true, message: 'Item details updated successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update item.' });
  }
}

/**
 * Delete item
 */
async function deleteItem(req, res) {
  try {
    const itemId = req.params.id;
    const itemRes = await query('SELECT * FROM items WHERE item_id = ?', [itemId]);
    if (itemRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = itemRes.rows[0];
    if (req.user.role !== 'ADMIN' && req.user.user_id !== item.user_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this item report.' });
    }

    await query('DELETE FROM items WHERE item_id = ?', [itemId]);
    return res.json({ success: true, message: 'Item report deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete item.' });
  }
}

module.exports = {
  reportLostItem,
  reportFoundItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem
};
