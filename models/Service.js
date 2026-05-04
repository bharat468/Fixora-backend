import pool from '../config/database.js';

class Service {
  /**
   * Get all active services (excluding Printing)
   */
  static async getAll() {
    try {
      const query = `
        SELECT * FROM services 
        WHERE is_active = true 
        ORDER BY name
      `;
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find service by ID
   */
  static async findById(id) {
    try {
      const query = 'SELECT * FROM services WHERE id = $1 AND is_active = true';
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find service by name
   */
  static async findByName(name) {
    try {
      const query = 'SELECT * FROM services WHERE name = $1 AND is_active = true';
      const result = await pool.query(query, [name]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new service
   */
  static async create({ name, description, icon, base_price = 299.00 }) {
    try {
      const query = `
        INSERT INTO services (name, description, icon, base_price)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      const values = [name, description, icon, base_price];
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('Service already exists');
      }
      throw error;
    }
  }

  /**
   * Update service
   */
  static async update(id, { name, description, icon, base_price, is_active }) {
    try {
      const query = `
        UPDATE services 
        SET name = COALESCE($1, name),
            description = COALESCE($2, description),
            icon = COALESCE($3, icon),
            base_price = COALESCE($4, base_price),
            is_active = COALESCE($5, is_active)
        WHERE id = $6
        RETURNING *
      `;
      const values = [name, description, icon, base_price, is_active, id];
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete service (soft delete)
   */
  static async delete(id) {
    try {
      const query = 'UPDATE services SET is_active = false WHERE id = $1 RETURNING *';
      const result = await pool.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

export default Service;
