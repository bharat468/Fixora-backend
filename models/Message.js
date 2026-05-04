import pool from '../config/database.js';

class Message {
  static async create({ senderId, receiverId, bookingId, message }) {
    const query = `
      INSERT INTO messages (sender_id, receiver_id, booking_id, message)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [senderId, receiverId, bookingId, message];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getByBooking(bookingId) {
    const query = `
      SELECT m.*, u.name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.booking_id = $1
      ORDER BY m.created_at ASC
    `;
    const result = await pool.query(query, [bookingId]);
    return result.rows;
  }

  static async markAsRead(messageId) {
    const query = 'UPDATE messages SET is_read = true WHERE id = $1';
    await pool.query(query, [messageId]);
  }
}

export default Message;
