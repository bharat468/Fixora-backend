import Provider from '../models/Provider.js';
import pool from '../config/database.js';

export const registerProvider = async (req, res) => {
  try {
    const { serviceId, experience, pricePerHour } = req.body;
    const userId = req.user.id;

    const provider = await Provider.create({
      userId,
      serviceId,
      experience,
      pricePerHour
    });

    res.status(201).json({
      success: true,
      message: 'Provider registered successfully',
      data: provider
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProvidersByService = async (req, res) => {
  try {
    const providers = await Provider.getByService(req.params.serviceId);
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPopularProviders = async (req, res) => {
  try {
    const providers = await Provider.getPopular();
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.getById(req.params.id);

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    res.json({ success: true, data: provider });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Provider Dashboard Stats
export const getProviderDashboard = async (req, res) => {
  try {
    const providerProfile = await Provider.getByUserId(req.user.id);

    if (!providerProfile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found' });
    }

    const providerId = providerProfile.id;

    // Get today's bookings count
    const todayBookingsQuery = await pool.query(
      `SELECT COUNT(*) as count FROM bookings 
       WHERE provider_id = $1 AND DATE(booking_date) = CURRENT_DATE`,
      [providerId]
    );

    // Get total earnings (completed bookings)
    const earningsQuery = await pool.query(
      `SELECT COALESCE(SUM(total_price), 0) as total FROM bookings 
       WHERE provider_id = $1 AND status = 'completed'`,
      [providerId]
    );

    // Get completed jobs count
    const completedJobsQuery = await pool.query(
      `SELECT COUNT(*) as count FROM bookings 
       WHERE provider_id = $1 AND status = 'completed'`,
      [providerId]
    );

    // Get average rating
    const ratingQuery = await pool.query(
      `SELECT COALESCE(rating, 0) as rating FROM providers WHERE id = $1`,
      [providerId]
    );

    res.json({
      success: true,
      data: {
        todayBookings: parseInt(todayBookingsQuery.rows[0].count),
        totalEarnings: parseFloat(earningsQuery.rows[0].total),
        completedJobs: parseInt(completedJobsQuery.rows[0].count),
        rating: parseFloat(ratingQuery.rows[0].rating).toFixed(1)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Provider's Services
export const getProviderServices = async (req, res) => {
  try {
    let providerId = req.params.providerId;

    if (!providerId) {
      const providerProfile = await Provider.getByUserId(req.user.id);
      if (!providerProfile) {
        return res.status(404).json({ success: false, message: 'Provider profile not found' });
      }
      providerId = providerProfile.id;
    }

    const query = await pool.query(
      `SELECT 
        s.id,
        s.name,
        s.description,
        p.price_per_hour as price,
        p.experience as duration,
        CASE WHEN p.available THEN 'active' ELSE 'inactive' END as status,
        COUNT(b.id) as bookings
       FROM providers p
       JOIN services s ON p.service_id = s.id
       LEFT JOIN bookings b ON b.provider_id = p.id AND b.service_id = s.id
       WHERE p.id = $1
       GROUP BY s.id, s.name, s.description, p.price_per_hour, p.experience, p.available`,
      [providerId]
    );

    res.json({
      success: true,
      data: query.rows
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
