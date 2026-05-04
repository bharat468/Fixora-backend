# Fixora Database Setup Guide

## 🚀 Quick Setup

### Step 1: Configure Environment Variables

Make sure your `.env` file has the correct Supabase connection string:

```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT].supabase.co:5432/postgres
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d
PORT=3000
```

### Step 2: Run Database Setup

```bash
node setup-database.js
```

This will:
- ✅ Drop all existing tables
- ✅ Create fresh tables with PIN-based authentication
- ✅ Insert 5 services (Electrician, Plumber, Carpenter, Painter, Cleaner)
- ✅ Insert 5 sample providers for testing
- ✅ Create all indexes and triggers

## 📊 Database Schema

### Users Table (PIN-Based Authentication)
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR 100) - User's full name
- phone (VARCHAR 10 UNIQUE) - 10-digit phone number
- pin (VARCHAR 255) - Hashed 4-digit PIN
- role (VARCHAR 20) - 'user', 'provider', or 'admin'
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Services Table
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR 100 UNIQUE)
- description (TEXT)
- icon (VARCHAR 50) - Material Community Icon name
- base_price (DECIMAL)
- is_active (BOOLEAN)
- created_at (TIMESTAMP)
```

### Providers Table
```sql
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER FK -> users)
- service_id (INTEGER FK -> services)
- experience (INTEGER) - Years of experience
- rating (DECIMAL 2,1) - Rating out of 5
- total_bookings (INTEGER)
- price_per_hour (DECIMAL)
- available (BOOLEAN)
- bio (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Bookings Table
```sql
- id (SERIAL PRIMARY KEY)
- user_id (INTEGER FK -> users)
- provider_id (INTEGER FK -> providers)
- service_id (INTEGER FK -> services)
- booking_date (TIMESTAMP)
- status (VARCHAR 20) - 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'
- total_price (DECIMAL)
- address (TEXT)
- notes (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Messages Table
```sql
- id (SERIAL PRIMARY KEY)
- sender_id (INTEGER FK -> users)
- receiver_id (INTEGER FK -> users)
- booking_id (INTEGER FK -> bookings)
- message (TEXT)
- is_read (BOOLEAN)
- created_at (TIMESTAMP)
```

## 🔐 Authentication System

### Registration
- **Name**: 2-50 characters, letters and spaces only
- **Phone**: Exactly 10 digits, must start with 6-9
- **PIN**: Exactly 4 digits, weak PINs rejected (0000, 1111, 1234, etc.)

### Login
- **Phone**: 10-digit number
- **PIN**: 4-digit PIN

### Reset PIN
- **Phone**: Registered phone number
- **New PIN**: 4 digits, weak PINs rejected

## 📝 Sample Data

### Services Included:
1. **Electrician** - ₹399/hour
2. **Plumber** - ₹349/hour
3. **Carpenter** - ₹299/hour
4. **Painter** - ₹449/hour
5. **Cleaner** - ₹249/hour

### Sample Providers:
- 5 providers created (one for each service)
- Phone numbers: 9876543210 - 9876543214
- All have ratings between 4.5 - 4.9
- Experience ranges from 4-10 years

## 🔧 Manual Setup (Alternative)

If you prefer to run SQL manually in Supabase:

1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `models/fresh-schema.sql`
3. Paste and execute
4. Verify tables created successfully

## ✅ Verification

After setup, verify with these queries:

```sql
-- Check all tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check services
SELECT * FROM services;

-- Check providers
SELECT p.id, u.name, s.name as service, p.rating, p.total_bookings
FROM providers p
JOIN users u ON p.user_id = u.id
JOIN services s ON p.service_id = s.id;
```

## 🐛 Troubleshooting

### Error: "column pin does not exist"
- Run `node setup-database.js` to recreate tables

### Error: "relation users does not exist"
- Database not initialized, run setup script

### Error: "duplicate key value violates unique constraint"
- Phone number already registered
- Use different phone number or reset database

## 🔄 Reset Database

To completely reset the database:

```bash
node setup-database.js
```

This will drop all tables and recreate them fresh.

## 📱 Testing Registration

After setup, test registration with:

```json
POST http://localhost:3000/api/auth/register
{
  "name": "Test User",
  "phone": "9876543215",
  "pin": "1357"
}
```

## 🎯 Next Steps

1. ✅ Run database setup
2. ✅ Start backend server: `npm run dev`
3. ✅ Test registration endpoint
4. ✅ Test login endpoint
5. ✅ Start React Native app
6. ✅ Register a new user from app
7. ✅ Login with registered credentials

## 📞 Support

If you encounter any issues:
1. Check `.env` file has correct DATABASE_URL
2. Verify Supabase project is active
3. Check console logs for detailed errors
4. Ensure all npm packages are installed
