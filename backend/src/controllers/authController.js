const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

/**
 * Register a new user (Student / Staff / Admin)
 */
async function register(req, res) {
  try {
    const { name, email, phone, student_staff_id, password, confirmPassword, role } = req.body;

    // 1. Validation
    if (!name || !email || !phone || !student_staff_id || !password) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Password and Confirm Password do not match.' });
    }

    // 2. Check duplicate email
    const existing = await query('SELECT user_id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
    }

    // 3. Hash password
    const password_hash = await bcrypt.hash(password, 10);
    const assignedRole = (role && ['USER', 'STAFF', 'ADMIN'].includes(role.toUpperCase())) ? role.toUpperCase() : 'USER';

    // 4. Save to Database
    const result = await query(`
      INSERT INTO users (name, email, phone, student_staff_id, password_hash, role, status)
      VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')
    `, [name.trim(), email.trim().toLowerCase(), phone.trim(), student_staff_id.trim(), password_hash, assignedRole]);

    const newUserId = result.insertId || (await query('SELECT user_id FROM users WHERE email = ?', [email.trim().toLowerCase()])).rows[0].user_id;

    // 5. Generate JWT token
    const token = jwt.sign(
      { user_id: newUserId, name, email: email.trim().toLowerCase(), role: assignedRole },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        user_id: newUserId,
        name,
        email: email.trim().toLowerCase(),
        phone,
        student_staff_id,
        role: assignedRole
      }
    });

  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during registration.' });
  }
}

/**
 * Login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter your email and password.' });
    }

    const userRes = await query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (userRes.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email address or password.' });
    }

    const user = userRes.rows[0];

    if (user.status === 'BANNED' || user.status === 'INACTIVE') {
      return res.status(403).json({ success: false, message: 'Your account is suspended. Please contact campus admin.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email address or password.' });
    }

    const token = jwt.sign(
      { user_id: user.user_id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        student_staff_id: user.student_staff_id,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Login Error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error during login.' });
  }
}

/**
 * Get current user profile (/api/auth/me)
 */
async function getMe(req, res) {
  try {
    const userRes = await query('SELECT user_id, name, email, phone, student_staff_id, role, status, created_at FROM users WHERE user_id = ?', [req.user.user_id]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }
    return res.json({ success: true, user: userRes.rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving user profile.' });
  }
}

/**
 * Forgot Password Flow
 */
async function forgotPassword(req, res) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Please enter your registered email address.' });
  }

  const userRes = await query('SELECT user_id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
  if (userRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'No account found with this email address.' });
  }

  return res.json({
    success: true,
    message: 'Password reset link sent to your registered email address (Demo token: RESET-2026-DEMO).'
  });
}

/**
 * Reset Password
 */
async function resetPassword(req, res) {
  const { email, newPassword, confirmPassword } = req.body;
  if (!email || !newPassword || newPassword !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match or fields missing.' });
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await query('UPDATE users SET password_hash = ? WHERE email = ?', [newHash, email.trim().toLowerCase()]);
  return res.json({ success: true, message: 'Password has been updated successfully. Please login with your new password.' });
}

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword
};
