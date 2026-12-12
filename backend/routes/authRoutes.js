import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, me } from '../controllers/authController.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: 'Too many attempts, try again later' },
});

router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.post('/logout', logout);
router.get('/me', protect, me);

export default router;
