-- ============================================
-- FIXORA DATABASE SCHEMA - FRESH SETUP
-- PIN-Based Authentication System
-- ============================================

-- Drop existing tables (in correct order to handle foreign keys)
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS providers CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- USERS TABLE (PIN-based authentication)
-- ============================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(10) UNIQUE NOT NULL,
  pin VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'provider', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster phone lookups
CREATE INDEX idx_users_phone ON users(phone);

-- ============================================
-- SERVICES TABLE
-- ============================================
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  base_price DECIMAL(10,2) DEFAULT 299.00,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PROVIDERS TABLE
-- ============================================
CREATE TABLE providers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES services(id) ON DELETE CASCADE,
  experience INTEGER DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 4.5,
  total_bookings INTEGER DEFAULT 0,
  price_per_hour DECIMAL(10,2) DEFAULT 299.00,
  available BOOLEAN DEFAULT true,
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, service_id)
);

-- Index for faster service lookups
CREATE INDEX idx_providers_service ON providers(service_id);
CREATE INDEX idx_providers_available ON providers(available);

-- ============================================
-- BOOKINGS TABLE
-- ============================================
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  provider_id INTEGER REFERENCES providers(id) ON DELETE CASCADE,
  service_id INTEGER REFERENCES services(id) ON DELETE CASCADE,
  booking_date TIMESTAMP NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  total_price DECIMAL(10,2) NOT NULL,
  address TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster queries
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_provider ON bookings(provider_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_date ON bookings(booking_date);

-- ============================================
-- MESSAGES TABLE
-- ============================================
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for faster message queries
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_booking ON messages(booking_id);

-- ============================================
-- INSERT DEFAULT SERVICES (Excluding Printing)
-- ============================================
INSERT INTO services (name, description, icon, base_price) VALUES
('Electrician', 'Professional electrical installation, repair, and maintenance services', 'lightning-bolt', 399.00),
('Plumber', 'Expert plumbing solutions for all your water and drainage needs', 'pipe-wrench', 349.00),
('Carpenter', 'Quality furniture making, repair, and woodwork services', 'hammer-screwdriver', 299.00),
('Painter', 'Professional home and office painting services', 'format-paint', 449.00),
('Cleaner', 'Thorough home and office cleaning services', 'broom', 249.00);

-- ============================================
-- INSERT SAMPLE PROVIDERS FOR TESTING
-- ============================================

-- Create sample provider users
INSERT INTO users (name, phone, pin, role) VALUES
('Rajesh Kumar', '9876543210', '$2a$10$YourHashedPinHere1', 'provider'),
('Amit Sharma', '9876543211', '$2a$10$YourHashedPinHere2', 'provider'),
('Suresh Patel', '9876543212', '$2a$10$YourHashedPinHere3', 'provider'),
('Vijay Singh', '9876543213', '$2a$10$YourHashedPinHere4', 'provider'),
('Ramesh Gupta', '9876543214', '$2a$10$YourHashedPinHere5', 'provider');

-- Create provider profiles
INSERT INTO providers (user_id, service_id, experience, rating, total_bookings, price_per_hour, bio) VALUES
(1, 1, 8, 4.8, 156, 399.00, 'Experienced electrician with 8+ years in residential and commercial electrical work'),
(2, 2, 6, 4.7, 134, 349.00, 'Professional plumber specializing in modern plumbing solutions'),
(3, 3, 10, 4.9, 203, 299.00, 'Master carpenter with expertise in custom furniture and woodwork'),
(4, 4, 5, 4.6, 98, 449.00, 'Skilled painter providing quality interior and exterior painting'),
(5, 5, 4, 4.5, 87, 249.00, 'Professional cleaner offering thorough home and office cleaning');

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_providers_updated_at BEFORE UPDATE ON providers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Verify tables created
SELECT 'Tables created successfully' AS status;

-- Show all services
SELECT * FROM services;

-- Show all providers with user details
SELECT 
    p.id,
    u.name,
    u.phone,
    s.name as service_name,
    p.experience,
    p.rating,
    p.total_bookings,
    p.price_per_hour
FROM providers p
JOIN users u ON p.user_id = u.id
JOIN services s ON p.service_id = s.id;
