import pool from './config/database.js';

async function testSetup() {
  try {
    console.log('🧪 Testing database setup...\n');

    // Test 1: Check if tables exist
    console.log('1️⃣ Checking tables...');
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    const tables = tablesResult.rows.map(r => r.table_name);
    console.log('   Tables found:', tables.join(', '));
    
    const requiredTables = ['users', 'services', 'providers', 'bookings', 'messages'];
    const missingTables = requiredTables.filter(t => !tables.includes(t));
    
    if (missingTables.length > 0) {
      console.log('   ❌ Missing tables:', missingTables.join(', '));
      console.log('   Run: npm run setup-db');
      process.exit(1);
    }
    console.log('   ✅ All required tables exist\n');

    // Test 2: Check users table structure
    console.log('2️⃣ Checking users table structure...');
    const usersColumns = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);
    
    const hasPin = usersColumns.rows.some(c => c.column_name === 'pin');
    const hasPhone = usersColumns.rows.some(c => c.column_name === 'phone');
    
    if (!hasPin) {
      console.log('   ❌ PIN column missing in users table');
      console.log('   Run: npm run setup-db');
      process.exit(1);
    }
    
    if (!hasPhone) {
      console.log('   ❌ Phone column missing in users table');
      console.log('   Run: npm run setup-db');
      process.exit(1);
    }
    
    console.log('   ✅ Users table has correct structure\n');

    // Test 3: Check services
    console.log('3️⃣ Checking services...');
    const servicesResult = await pool.query('SELECT name, base_price FROM services WHERE is_active = true ORDER BY name');
    
    if (servicesResult.rows.length === 0) {
      console.log('   ❌ No services found');
      console.log('   Run: npm run setup-db');
      process.exit(1);
    }
    
    console.log('   Services available:');
    servicesResult.rows.forEach(s => {
      console.log(`   - ${s.name} (₹${s.base_price})`);
    });
    console.log('   ✅ Services loaded\n');

    // Test 4: Check providers
    console.log('4️⃣ Checking providers...');
    const providersResult = await pool.query(`
      SELECT p.id, u.name, s.name as service, p.rating, p.total_bookings
      FROM providers p
      JOIN users u ON p.user_id = u.id
      JOIN services s ON p.service_id = s.id
      ORDER BY p.id
    `);
    
    if (providersResult.rows.length === 0) {
      console.log('   ⚠️  No providers found (optional)');
    } else {
      console.log(`   ✅ ${providersResult.rows.length} providers found\n`);
    }

    // Test 5: Test database connection
    console.log('5️⃣ Testing database connection...');
    const timeResult = await pool.query('SELECT NOW()');
    console.log('   ✅ Database connection working\n');

    console.log('🎉 All tests passed! Database is ready.\n');
    console.log('📱 You can now:');
    console.log('   1. Start backend: npm run dev');
    console.log('   2. Test registration from your app');
    console.log('   3. Login with registered credentials\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\nFull error:', error);
    console.log('\n💡 Solution: Run database setup');
    console.log('   npm run setup-db\n');
    process.exit(1);
  }
}

testSetup();
