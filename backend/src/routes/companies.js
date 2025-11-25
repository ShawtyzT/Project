const express = require('express');
const router = express.Router();
const { getCompanies, createCompany, updateCompany, deleteCompany } = require('../controllers/companyController');
const { authenticate } = require('../middleware/auth');
const { requireSuperAdmin } = require('../middleware/roleCheck');
const { validateCompany } = require('../middleware/validation');

router.get('/', authenticate, getCompanies);
router.post('/', authenticate, requireSuperAdmin, validateCompany, createCompany);
router.put('/:id', authenticate, requireSuperAdmin, updateCompany);
router.delete('/:id', authenticate, requireSuperAdmin, deleteCompany);

module.exports = router;

