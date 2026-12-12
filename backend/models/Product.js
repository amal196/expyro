import mongoose from 'mongoose';
import { expiryStatus } from '../utils/expiryUtils.js';

export const CATEGORIES = [
  'Fruits', 'Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery',
  'Beverages', 'Snacks', 'Grains & Cereals', 'Others',
];
export const UNITS = ['Pieces', 'Kg', 'Grams', 'Litres', 'Millilitres', 'Packets'];
export const STATUSES = ['available', 'consumed', 'discarded'];

const productSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, enum: CATEGORIES },
    quantity: { type: Number, required: true, min: [0.01, 'Quantity must be more than 0'] },
    unit: { type: String, required: true, enum: UNITS },
    purchaseDate: { type: String, required: true },
    expiryDate: { type: String, required: true },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
    status: { type: String, enum: STATUSES, default: 'available' },
  },
  { timestamps: true }
);

productSchema.index({ userId: 1, status: 1, expiryDate: 1 });

// Expiry status is calculated on every response, never stored.
productSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.expiryStatus = expiryStatus(ret.expiryDate);
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Product', productSchema);
