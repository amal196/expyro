import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login, logout, me, forgotPassword, resetPassword, updateProfile, changePassword, deleteAccount } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

// Counted per email address, because behind Vercel many users can share one IP.
const limit = (max) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: max,
    keyGenerator: (req) => String(req.user?.id || req.body?.email || req.body?.token || 'none').trim().toLowerCase(),
    message: { message: 'Too many attempts, try again in 15 minutes' },
  });

router.post('/register', limit(10), register);
router.post('/login', limit(20), login);
router.post('/forgot-password', limit(3), forgotPassword);
router.post('/reset-password', limit(10), resetPassword);
router.post('/logout', logout);
router.get('/me', protect, me);
router.patch('/me', protect, updateProfile);
router.patch('/password', protect, limit(10), changePassword);
router.delete('/me', protect, limit(10), deleteAccount);

export default router;
