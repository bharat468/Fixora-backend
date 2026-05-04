-- Remove Printing service from database
-- Run this in Supabase SQL Editor

DELETE FROM services WHERE name = 'Printing';

-- Verify
SELECT * FROM services ORDER BY id;
