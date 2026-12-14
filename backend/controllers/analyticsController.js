import Product from '../models/Product.js';
import { todayIST, expiryStatus } from '../utils/expiryUtils.js';

// All figures are product counts, not quantities.
// Waste = thrown away + expired items that were never marked as used.
export const getWaste = async (req, res) => {
  const products = await Product.find({ userId: req.user.id }).sort({ category: 1 });
  const today = todayIST();
  const isExpired = (p) => p.status === 'available' && p.expiryDate < today;

  const consumed = products.filter((p) => p.status === 'consumed').length;
  const discarded = products.filter((p) => p.status === 'discarded').length;
  const expired = products.filter(isExpired).length;
  const soon = products.filter((p) => p.status === 'available' && expiryStatus(p.expiryDate, today) === 'soon').length;
  const wasted = discarded + expired;
  const finished = consumed + wasted;

  const byCategory = {};
  for (const p of products) {
    if (p.status === 'discarded' || isExpired(p)) byCategory[p.category] = (byCategory[p.category] || 0) + 1;
  }

  res.json({
    total: products.length,
    available: products.filter((p) => p.status === 'available').length - expired,
    soon,
    consumed,
    discarded,
    expired,
    wasted,
    wasteRate: finished ? Math.round((wasted / finished) * 100) : null,
    wasteByCategory: Object.entries(byCategory)
      .map(([category, items]) => ({ category, items }))
      .sort((a, b) => b.items - a.items),
  });
};
