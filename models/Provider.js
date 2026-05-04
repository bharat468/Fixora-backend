import pool from '../config/database.js';

class Provider {
  static async create({ userId, serviceId, experience, pricePerHour }) {
    const query = `
      INSERT INTO providers (user_id, service_id, experience, price_per_hour)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [userId, serviceId, experience, pricePerHour];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getByService(serviceId) {
    const query = `
      SELECT p.*, u.name, u.phone, s.name as service_name
      FROM providers p
      JOIN users u ON p.user_id = u.id
      JOIN services s ON p.service_id = s.id
      WHERE p.service_id = $1 AND p.available = true
      ORDER BY p.rating DESC, p.total_bookings DESC
    `;
    const result = await pool.query(query, [serviceId]);
    return result.rows;
  }

  static async getPopular(limit = 10) {
    const query = `
      SELECT p.*, u.name, u.phone, s.name as service_name, s.icon
      FROM providers p
      JOIN users u ON p.user_id = u.id
      JOIN services s ON p.service_id = s.id
      WHERE p.available = true
      ORDER BY p.rating DESC, p.total_bookings DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  }

  static async getById(providerId) {
    const query = `
      SELECT p.*, u.name, u.phone, s.name as service_name, s.description as service_description, s.icon
      FROM providers p
      JOIN users u ON p.user_id = u.id
      JOIN services s ON p.service_id = s.id
      WHERE p.id = $1
    `;
    const result = await pool.query(query, [providerId]);
    return result.rows[0];
  }

  static async getByUserId(userId) {
    const query = `
      SELECT p.*, u.name, u.phone, s.name as service_name
      FROM providers p
      JOIN users u ON p.user_id = u.id
      JOIN services s ON p.service_id = s.id
      WHERE p.user_id = $1
      ORDER BY p.created_at ASC
      LIMIT 1
    `;
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  }
}

export default Provider;
