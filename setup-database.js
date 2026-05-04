import pool from './config/database.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function setupDatabase() {
  try {
    console.log('🚀 Starting database setup...\n');

    // Read the SQL file
    const sqlFile = join(__dirname, 'models', 'fresh-schema.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');

    // Execute the SQL
    console.log('📝 Executing SQL schema...');
    await pool.query(sql);

    console.log('\n✅ Database setup completed successfully!');
    console.log('\n📊 Database Summary:');
    console.log('   - Users table created (PIN-based auth)');
    console.log('   - Services table created (5 services)');
    console.log('   - Providers table created (5 sample providers)');
    console.log('   - Bookings table created');
    console.log('   - Messages table created');
    console.log('   - All indexes and triggers created');

    // Verify services
    const servicesResult = await pool.query('SELECT COUNT(*) FROM services');
    console.log(`\n✅ Services loaded: ${servicesResult.rows[0].count}`);

    // Verify providers
    const providersResult = await pool.query('SELECT COUNT(*) FROM providers');
    console.log(`✅ Providers loaded: ${providersResult.rows[0].count}`);

    console.log('\n🎉 Your database is ready to use!');
    console.log('\n📱 You can now register users with:');
    console.log('   - Name (2-50 characters)');
    console.log('   - Phone (10 digits, starts with 6-9)');
    console.log('   - PIN (4 digits)');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database setup failed:', error.message);
    console.error('\nError details:', error);
    process.exit(1);
  }
}

setupDatabase();
