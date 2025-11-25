const { body, param, query, validationResult } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Register validation
const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'agent', 'admin', 'superadmin'])
    .withMessage('Invalid role'),
  handleValidationErrors
];

// Login validation
const validateLogin = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// User ID validation
const validateUserId = [
  param('id')
    .isInt()
    .withMessage('Invalid user ID'),
  handleValidationErrors
];

// Chat validation
const validateChat = [
  body('customerId')
    .isInt()
    .withMessage('Invalid customer ID'),
  body('channel')
    .isIn(['facebook', 'whatsapp', 'line', 'website'])
    .withMessage('Invalid channel'),
  body('initialMessage')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Message too long'),
  handleValidationErrors
];

// Message validation
const validateMessage = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Message content is required')
    .isLength({ max: 5000 })
    .withMessage('Message too long'),
  body('type')
    .optional()
    .isIn(['admin', 'customer', 'ai'])
    .withMessage('Invalid message type'),
  handleValidationErrors
];

// Company validation
const validateCompany = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 255 })
    .withMessage('Company name too long'),
  body('companyEmail')
    .trim()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateUserId,
  validateChat,
  validateMessage,
  validateCompany
};

