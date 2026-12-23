const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', matchController.getAllMatches);
router.get('/:itemId', matchController.getMatchesByItemId);
router.post('/rematch', authenticateToken, matchController.triggerRematch);

module.exports = router;
