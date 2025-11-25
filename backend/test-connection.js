// Script สำหรับทดสอบการเชื่อมต่อกับ MySQL/HeidiSQL
// Usage: node test-connection.js

require('dotenv').config();
const { testConnection, query } = require('./src/utils/database');

(async () => {
  console.log('🔍 Testing database connection...\n');
  
  console.log('Configuration:');
  console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`  User: ${process.env.DB_USER || 'root'}`);
  console.log(`  Database: ${process.env.DB_NAME || 'onechat'}`);
  console.log(`  Port: ${process.env.DB_PORT || 3306}\n`);

  // Test connection
  const connected = await testConnection();
  
  if (!connected) {
    console.log('❌ Connection failed!');
    console.log('\nPlease check:');
    console.log('  1. MySQL/MariaDB service is running');
    console.log('  2. .env file is configured correctly');
    console.log('  3. Database credentials are correct');
    console.log('  4. Database "onechat" exists');
    process.exit(1);
  }

  console.log('✅ Connection successful!\n');

  // Test query
  try {
    console.log('📊 Testing queries...\n');
    
    // Check database
    const [dbCheck] = await query('SELECT DATABASE() as current_db');
    console.log(`Current database: ${dbCheck.current_db}\n`);

    // Count tables
    const [tableCount] = await query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = ?
    `, [process.env.DB_NAME || 'onechat']);
    console.log(`Tables found: ${tableCount.count}\n`);

    // List tables
    const tables = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = ?
      ORDER BY table_name
    `, [process.env.DB_NAME || 'onechat']);
    
    console.log('Available tables:');
    tables.forEach((table, index) => {
      console.log(`  ${index + 1}. ${table.table_name}`);
    });
    console.log('');

    // Check users table
    const userCount = await query('SELECT COUNT(*) as count FROM users');
    console.log(`Users in database: ${userCount[0].count}`);

    // Check superadmin
    const superadmins = await query(
      'SELECT id, username, email, role FROM users WHERE role = ?',
      ['superadmin']
    );
    
    if (superadmins.length > 0) {
      console.log('\nSuperAdmin accounts:');
      superadmins.forEach(admin => {
        console.log(`  - ${admin.username} (${admin.email})`);
      });
    } else {
      console.log('\n⚠️  No superadmin found. Run schema.sql or create-admin.js');
    }

    console.log('\n✅ All tests passed!');
    console.log('🎉 Database is ready to use!');
    
  } catch (error) {
    console.error('❌ Query test failed:', error.message);
    console.log('\nPlease make sure:');
    console.log('  1. Database schema is created (run schema.sql)');
    console.log('  2. All tables exist');
    process.exit(1);
  }
})();

