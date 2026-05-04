import pool from '../config/database.js';

class Booking {
  static async create({ userId, providerId, serviceId, bookingDate, totalPrice, address, notes }) {
    const query = `
      INSERT INTO bookings (user_id, provider_id, service_id, booking_date, total_price, address, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [userId, providerId, serviceId, bookingDate, totalPrice, address, notes];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getUserBookings(userId) {
    const query = `
      SELECT b.*, s.name as service_name, s.icon, u.name as provider_name, u.phone as provider_phone
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async updateStatus(bookingId, status) {
    const query = `
      UPDATE bookings 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, bookingId]);
    return result.rows[0];
  }

  static async getById(bookingId) {
    const query = `
      SELECT b.*, s.name as service_name, s.icon, u.name as provider_name, u.phone as provider_phone
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN providers p ON b.provider_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE b.id = $1
    `;
    const result = await pool.query(query, [bookingId]);
    return result.rows[0];
  }
}

export default Booking;
