import { Router } from 'express';
import protect from '../middleware/authMiddleware.js';
import {
  createProduct, getProducts, getProduct, updateProduct, updateStatus, deleteProduct,
} from '../controllers/productController.js';

const router = Router();
router.use(protect);

router.route('/').get(getProducts).post(createProduct);
router.route('/:id').get(getProduct).put(updateProduct).delete(deleteProduct);
router.patch('/:id/status', updateStatus);

export default router;
