const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/dashboard', authenticateToken, authorizeRoles('ADMIN', 'STAFF'), adminController.getDashboard);
router.get('/analytics', authenticateToken, authorizeRoles('ADMIN', 'STAFF'), adminController.getAnalytics);
router.get('/users', authenticateToken, authorizeRoles('ADMIN'), adminController.getUsers);
router.put('/users/:id', authenticateToken, authorizeRoles('ADMIN'), adminController.updateUser);

module.exports = router;
