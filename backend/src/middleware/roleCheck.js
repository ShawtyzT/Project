// Check if user has required role
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

// Check if user is admin or superadmin
const requireAdmin = requireRole('admin', 'superadmin');

// Check if user is superadmin only
const requireSuperAdmin = requireRole('superadmin');

// Check if user owns resource or is admin
const requireOwnershipOrAdmin = (resourceUserIdField = 'user_id') => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // SuperAdmin and Admin can access anything
    if (req.user.role === 'superadmin' || req.user.role === 'admin') {
      return next();
    }

    // Check if user owns the resource
    const resourceId = req.params.id;
    const { query } = require('../utils/database');
    
    try {
      const table = req.route.path.split('/')[1]; // Extract table name from route
      const results = await query(
        `SELECT ${resourceUserIdField} FROM ${table} WHERE id = ?`,
        [resourceId]
      );

      if (results.length === 0) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      if (results[0][resourceUserIdField] !== req.user.id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      next();
    } catch (error) {
      return res.status(500).json({ error: 'Authorization error' });
    }
  };
};

module.exports = {
  requireRole,
  requireAdmin,
  requireSuperAdmin,
  requireOwnershipOrAdmin
};

