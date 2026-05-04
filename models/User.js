import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  /**
   * Create a new user with PIN-based authentication
   */
  static async create({ name, phone, pin, role = 'user' }) {
    try {
      // Hash the PIN with bcrypt (10 rounds)
      const hashedPin = await bcrypt.hash(pin, 10);
      
      const query = `
        INSERT INTO users (name, phone, pin, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, phone, role, created_at
      `;
      
      const values = [name, phone, hashedPin, role];
      const result = await pool.query(query, values);
      
      return result.rows[0];
    } catch (error) {
      // Handle unique constraint violation
      if (error.code === '23505') {
        throw new Error('Phone number already registered');
      }
      throw error;
    }
  }

  /**
   * Find user by phone number
   */
  static async findByPhone(phone) {
    try {
      const query = 'SELECT * FROM users WHERE phone = $1';
      const result = await pool.query(query, [phone]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find user by ID (without PIN)
   */
  static async findById(id) {
    try {
      const query = 'SELECT id, name, phone, role, created_at FROM users WHERE id = $1';
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Compare plain PIN with hashed PIN
   */
  static async comparePin(plainPin, hashedPin) {
    try {
      return await bcrypt.compare(plainPin, hashedPin);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user's PIN
   */
  static async updatePin(phone, newPin) {
    try {
      const hashedPin = await bcrypt.hash(newPin, 10);
      
      const query = `
        UPDATE users 
        SET pin = $1, updated_at = CURRENT_TIMESTAMP 
        WHERE phone = $2 
        RETURNING id, name, phone, role
      `;
      
      const result = await pool.query(query, [hashedPin, phone]);
      
      if (result.rows.length === 0) {
        throw new Error('User not found');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all users (admin only)
   */
  static async getAll() {
    try {
      const query = 'SELECT id, name, phone, role, created_at FROM users ORDER BY created_at DESC';
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete user by ID
   */
  static async deleteById(id) {
    try {
      const query = 'DELETE FROM users WHERE id = $1 RETURNING id';
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if phone number exists
   */
  static async phoneExists(phone) {
    try {
      const query = 'SELECT EXISTS(SELECT 1 FROM users WHERE phone = $1)';
      const result = await pool.query(query, [phone]);
      return result.rows[0].exists;
    } catch (error) {
      throw error;
    }
  }
}

export default User;
