// Script สำหรับสร้าง SuperAdmin ใหม่
// Usage: node scripts/create-admin.js <username> <email> <password>

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

const createAdmin = async () => {
  const username = process.argv[2] || 'superadmin';
  const email = process.argv[3] || 'admin@onechat.com';
  const password = process.argv[4] || 'admin123';

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'onechat'
    });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Check if user exists
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existing.length > 0) {
      // Update existing user
      await connection.execute(
        'UPDATE users SET password = ?, role = ? WHERE username = ?',
        [hashedPassword, 'superadmin', username]
      );
      console.log(`✅ Updated existing user: ${username}`);
    } else {
      // Create new user
      await connection.execute(
        'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, 'superadmin']
      );
      console.log(`✅ Created new superadmin: ${username}`);
    }

    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`   ⚠️  Please change the password after first login!`);

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createAdmin();

