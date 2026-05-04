import pool from './config/database.js';

async function testDatabase() {
  try {
    console.log('Testing database connection...\n');

    // Test connection
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Database connected:', result.rows[0].now);

    // Check if users table exists
    const tableCheck = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'users'
    `);

    if (tableCheck.rows.length === 0) {
      console.log('\n❌ ERROR: Users table does not exist!');
      console.log('You need to run the SQL script in Supabase dashboard.');
      console.log('File: Backend/supabase-quick-setup.sql\n');
    } else {
      console.log('✅ Users table exists');

      // Check all tables
      const allTables = await pool.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name
      `);

      console.log('\n📋 All tables:');
      allTables.rows.forEach(row => {
        console.log('  -', row.table_name);
      });

      // Check services
      const services = await pool.query('SELECT COUNT(*) FROM services');
      console.log(`\n✅ Services count: ${services.rows[0].count}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database error:', error.message);
    console.log('\nPossible issues:');
    console.log('1. Database tables not created (run SQL script in Supabase)');
    console.log('2. Wrong DATABASE_URL in .env file');
    console.log('3. Network/connection issue\n');
    process.exit(1);
  }
}

testDatabase();
