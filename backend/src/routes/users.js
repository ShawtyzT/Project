const express = require('express');
const router = express.Router();
const { getUsers, getUserById, updateUser, deleteUser, changeRole } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin, requireSuperAdmin } = require('../middleware/roleCheck');
const { validateUserId } = require('../middleware/validation');

router.get('/', authenticate, requireAdmin, getUsers);
router.get('/:id', authenticate, validateUserId, getUserById);
router.put('/:id', authenticate, validateUserId, updateUser);
router.delete('/:id', authenticate, requireAdmin, validateUserId, deleteUser);
router.post('/:id/change-role', authenticate, requireSuperAdmin, validateUserId, changeRole);

module.exports = router;

