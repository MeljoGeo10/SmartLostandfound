const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', itemController.getItems);
router.get('/:id', itemController.getItemById);

router.post('/lost', authenticateToken, upload.single('image'), itemController.reportLostItem);
router.post('/found', authenticateToken, upload.single('image'), itemController.reportFoundItem);

router.put('/:id', authenticateToken, itemController.updateItem);
router.delete('/:id', authenticateToken, itemController.deleteItem);

module.exports = router;
