import express from 'express';
import { createBooking, getUserBookings, getBookingById, updateBookingStatus, getProviderBookings } from '../controllers/bookingController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, createBooking);
router.get('/my-bookings', authenticate, getUserBookings);
router.get('/provider-bookings', authenticate, getProviderBookings);
router.get('/:id', authenticate, getBookingById);
router.patch('/:id/status', authenticate, updateBookingStatus);

export default router;
