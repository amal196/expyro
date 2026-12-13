import { Router } from 'express';
import protect from '../middleware/authMiddleware.js';
import { getWaste } from '../controllers/analyticsController.js';

const router = Router();
router.get('/waste', protect, getWaste);

export default router;
