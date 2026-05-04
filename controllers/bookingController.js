import Booking from '../models/Booking.js';
import pool from '../config/database.js';
import Provider from '../models/Provider.js';

export const createBooking = async (req, res) => {
  try {
    const { providerId, serviceId, bookingDate, totalPrice, address, notes } = req.body;
    const userId = req.user.id;

    if (!providerId || !serviceId || !bookingDate || !totalPrice || !address) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const booking = await Booking.create({
      userId,
      providerId,
      serviceId,
      bookingDate,
      totalPrice,
      address,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.getUserBookings(req.user.id);
    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.getById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user_id !== req.user.id) {
      const providerProfile = await Provider.getByUserId(req.user.id);
      if (!providerProfile || booking.provider_id !== providerProfile.id) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status' });
    }

    const booking = await Booking.updateStatus(req.params.id, status);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({
      success: true,
      message: 'Booking status updated',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Provider's Bookings
export const getProviderBookings = async (req, res) => {
  try {
    const providerProfile = await Provider.getByUserId(req.user.id);

    if (!providerProfile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    const providerId = providerProfile.id;

    const query = await pool.query(
      `SELECT 
        b.id,
        b.booking_date,
        b.total_price,
        b.address,
        b.notes,
        b.status,
        b.created_at,
        u.name as customer_name,
        u.phone as customer_phone,
        s.name as service_name,
        s.description as service_description
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN services s ON b.service_id = s.id
       WHERE b.provider_id = $1
       ORDER BY b.booking_date DESC, b.created_at DESC`,
      [providerId]
    );

    // Format the bookings with proper date and time
    const bookings = query.rows.map(booking => ({
      ...booking,
      booking_date: new Date(booking.booking_date).toISOString().split('T')[0],
      booking_time: new Date(booking.booking_date).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    }));

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
