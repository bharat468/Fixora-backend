-- Update Users Table for PIN-based Authentication
-- Run this in Supabase SQL Editor

-- Add PIN column and make email optional
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin VARCHAR(4);

-- Update existing users to have a default PIN (optional)
-- UPDATE users SET pin = '1234' WHERE pin IS NULL;

-- Make phone the primary authentication method
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone_unique ON users(phone);

-- Verify changes
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'users' 
ORDER BY ordinal_position;
