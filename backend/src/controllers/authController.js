const jwt = require('jsonwebtoken');
const { query, transaction } = require('../utils/database');
const { hashPassword, comparePassword } = require('../utils/encryption');
const { sanitize, isValidEmail } = require('../utils/helpers');

// Register new user
const register = async (req, res) => {
  try {
    const { username, email, password, role = 'customer', companyName, storeName } = req.body;

    // Check if username exists
    const existingUsers = await query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const result = await query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [sanitize(username), sanitize(email), hashedPassword, role]
    );

    const userId = result.insertId;

    // If company/store info provided, create them
    let companyId = null;
    if (companyName && (role === 'admin' || role === 'superadmin')) {
      const companyResult = await query(
        'INSERT INTO companies (company_name, company_owner, company_email, super_admin_id) VALUES (?, ?, ?, ?)',
        [sanitize(companyName), sanitize(username), sanitize(email), role === 'superadmin' ? userId : null]
      );
      companyId = companyResult.insertId;

      // Update user with company_id
      await query('UPDATE users SET company_id = ? WHERE id = ?', [companyId, userId]);
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId, username, role, companyId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: userId,
        username,
        email,
        role,
        companyId
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const users = await query(
      'SELECT id, username, email, password, role, company_id, store_id FROM users WHERE username = ? OR email = ?',
      [username, username]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last_seen
    await query('UPDATE users SET last_seen = NOW(), is_online = TRUE WHERE id = ?', [user.id]);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role, companyId: user.company_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        companyId: user.company_id,
        storeId: user.store_id
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    await query('UPDATE users SET is_online = FALSE, last_seen = NOW() WHERE id = ?', [req.user.id]);
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true });
    
    // Get user
    const users = await query(
      'SELECT id, username, role, company_id FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    const user = users[0];

    // Generate new token
    const newToken = jwt.sign(
      { userId: user.id, username: user.username, role: user.role, companyId: user.company_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      token: newToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        companyId: user.company_id
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get current user
const getMe = async (req, res) => {
  try {
    const users = await query(
      'SELECT id, username, email, role, company_id, store_id, is_online, last_seen, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    delete user.password;

    res.json({ user });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  getMe
};

