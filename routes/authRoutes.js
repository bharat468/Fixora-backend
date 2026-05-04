import express from 'express';
import { register, login, resetPin, getProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/reset-pin', resetPin);
router.get('/profile', authenticate, getProfile);

export default router;
