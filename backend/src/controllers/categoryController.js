const { query } = require('../config/db');

async function getCategories(req, res) {
  try {
    const categories = await query('SELECT * FROM categories WHERE status = "ACTIVE" ORDER BY category_name ASC');
    return res.json({ success: true, categories: categories.rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve categories.' });
  }
}

async function createCategory(req, res) {
  try {
    const { category_name, description } = req.body;
    if (!category_name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }
    await query('INSERT INTO categories (category_name, description, status) VALUES (?, ?, "ACTIVE")', [category_name.trim(), description || '']);
    return res.status(201).json({ success: true, message: 'Category added successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
}

module.exports = {
  getCategories,
  createCategory
};
