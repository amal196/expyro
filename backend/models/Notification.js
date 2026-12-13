import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type: { type: String, enum: ['soon', 'today', 'expired'], required: true },
    isRead: { type: Boolean, default: false },
    deduplicationKey: { type: String, required: true },
  },
  { timestamps: true }
);

// The database itself refuses a second copy of the same alert.
notificationSchema.index({ userId: 1, deduplicationKey: 1 }, { unique: true });

export default mongoose.model('Notification', notificationSchema);
