const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', authenticateToken, upload.single('proof_image'), claimController.submitClaim);
router.get('/', authenticateToken, claimController.getClaims);
router.put('/:id/approve', authenticateToken, authorizeRoles('ADMIN', 'STAFF'), claimController.approveClaim);
router.put('/:id/reject', authenticateToken, authorizeRoles('ADMIN', 'STAFF'), claimController.rejectClaim);

module.exports = router;
