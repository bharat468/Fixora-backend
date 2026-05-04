import express from 'express';
import { registerProvider, getProvidersByService, getPopularProviders, getProviderById, getProviderDashboard, getProviderServices } from '../controllers/providerController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', authenticate, registerProvider);
router.get('/service/:serviceId', getProvidersByService);
router.get('/popular', getPopularProviders);
router.get('/dashboard', authenticate, getProviderDashboard);
router.get('/:providerId/services', authenticate, getProviderServices);
router.get('/:id', getProviderById);

export default router;
