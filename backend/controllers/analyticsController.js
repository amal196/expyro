import Product from '../models/Product.js';

// All figures are product counts, not quantities (1 Kg and 2 Packets can't be added).
export const getWaste = async (req, res) => {
  const products = await Product.find({ userId: req.user.id }).sort({ category: 1 });
  const count = (status) => products.filter((p) => p.status === status).length;
  const consumed = count('consumed');
  const discarded = count('discarded');
  const finished = consumed + discarded;

  const byCategory = {};
  for (const p of products) {
    if (p.status === 'discarded') byCategory[p.category] = (byCategory[p.category] || 0) + 1;
  }

  res.json({
    total: products.length,
    available: count('available'),
    consumed,
    discarded,
    wasteRate: finished ? Math.round((discarded / finished) * 100) : null,
    wasteByCategory: Object.entries(byCategory)
      .map(([category, items]) => ({ category, items }))
      .sort((a, b) => b.items - a.items),
  });
};
