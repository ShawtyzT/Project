const { query } = require('../utils/database');
const { hashPassword } = require('../utils/encryption');
const { paginate, sanitize } = require('../utils/helpers');

// Get all users
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, company } = req.query;
    const { offset, limit: limitNum } = paginate(parseInt(page), parseInt(limit));

    let sql = 'SELECT id, username, email, role, company_id, store_id, is_online, last_seen, created_at FROM users WHERE 1=1';
    const params = [];

    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }

    if (company) {
      sql += ' AND company_id = ?';
      params.push(company);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const users = await query(sql, params);
    const [countResult] = await query('SELECT COUNT(*) as total FROM users WHERE 1=1' + (role ? ' AND role = ?' : '') + (company ? ' AND company_id = ?' : ''), 
      [role, company].filter(Boolean));

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total: countResult.total,
        pages: Math.ceil(countResult.total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const users = await query(
      'SELECT id, username, email, role, company_id, store_id, is_online, last_seen, created_at FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role, companyId, storeId } = req.body;

    // Check if user exists
    const users = await query('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check permissions
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const updates = [];
    const params = [];

    if (email) {
      updates.push('email = ?');
      params.push(sanitize(email));
    }

    if (role && (req.user.role === 'superadmin')) {
      updates.push('role = ?');
      params.push(role);
    }

    if (companyId !== undefined) {
      updates.push('company_id = ?');
      params.push(companyId);
    }

    if (storeId !== undefined) {
      updates.push('store_id = ?');
      params.push(storeId);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    params.push(id);
    await query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

    const updatedUsers = await query(
      'SELECT id, username, email, role, company_id, store_id, is_online, last_seen FROM users WHERE id = ?',
      [id]
    );

    res.json({ user: updatedUsers[0] });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const users = await query('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    await query('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

// Change user role
const changeRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { newRole } = req.body;

    if (!['customer', 'agent', 'admin', 'superadmin'].includes(newRole)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    await query('UPDATE users SET role = ? WHERE id = ?', [newRole, id]);

    const users = await query(
      'SELECT id, username, email, role, company_id FROM users WHERE id = ?',
      [id]
    );

    res.json({ user: users[0] });
  } catch (error) {
    console.error('Change role error:', error);
    res.status(500).json({ error: 'Failed to change role' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  changeRole
};

