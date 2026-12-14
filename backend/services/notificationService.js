import Notification from '../models/Notification.js';
import Product from '../models/Product.js';
import { addDays, todayIST, SOON_DAYS } from '../utils/expiryUtils.js';

const typeFor = (expiryDate, today) => {
  if (expiryDate < today) return 'expired';
  return expiryDate === today ? 'today' : 'soon';
};

// The text is built when read, so "tomorrow" is never out of date.
const messageFor = ({ name, expiryDate }, today) => {
  if (expiryDate < today) return `${name} has expired.`;
  if (expiryDate === today) return `${name} expires today.`;
  if (expiryDate === addDays(today, 1)) return `${name} expires tomorrow.`;
  return `${name} will expire within ${SOON_DAYS} days.`;
};

// Brings a user's alerts in line with their inventory, then returns them.
export const syncNotifications = async (userId) => {
  const today = todayIST();
  const products = await Product.find({
    userId,
    status: 'available',
    expiryDate: { $lte: addDays(today, SOON_DAYS) },
  }).sort({ expiryDate: 1 });

  const wanted = products.map((product) => {
    const type = typeFor(product.expiryDate, today);
    return { product, type, key: `${product._id}:${type}:${product.expiryDate}` };
  });

  // Remove alerts that no longer apply (consumed, deleted, date changed).
  await Notification.deleteMany({ userId, deduplicationKey: { $nin: wanted.map((w) => w.key) } });

  await Promise.all(
    wanted.map(({ product, type, key }) =>
      Notification.updateOne(
        { userId, deduplicationKey: key },
        { $setOnInsert: { productId: product._id, type } },
        { upsert: true }
      ).catch((err) => {
        if (err.code !== 11000) throw err; // another request created it first
      })
    )
  );

  const saved = await Notification.find({ userId });
  const byKey = new Map(saved.map((n) => [n.deduplicationKey, n]));

  return wanted
    .filter((w) => byKey.has(w.key))
    .map(({ product, type, key }) => ({
      _id: byKey.get(key)._id,
      isRead: byKey.get(key).isRead,
      type,
      productId: product._id,
      productName: product.name,
      message: messageFor(product, today),
    }));
};
