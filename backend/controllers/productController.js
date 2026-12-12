import mongoose from 'mongoose';
import Product, { STATUSES } from '../models/Product.js';
import { addDays, isValidDate, todayIST, SOON_DAYS } from '../utils/expiryUtils.js';

// Only these fields are read from the request. userId and status never are.
const FIELDS = ['name', 'category', 'quantity', 'unit', 'purchaseDate', 'expiryDate', 'notes'];
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const dateError = ({ purchaseDate, expiryDate }) => {
  if (!isValidDate(purchaseDate) || !isValidDate(expiryDate)) return 'Dates must be YYYY-MM-DD';
  if (purchaseDate > todayIST()) return 'Purchase date cannot be in the future';
  if (expiryDate < purchaseDate) return 'Expiry date cannot be before purchase date';
  return null;
};

// Matching on userId too means another user's product looks like "not found".
const findOwned = (req) =>
  mongoose.isValidObjectId(req.params.id)
    ? Product.findOne({ _id: req.params.id, userId: req.user.id })
    : null;

const missing = (res) => res.status(404).json({ message: 'Product not found' });

export const createProduct = async (req, res) => {
  const data = pick(req.body);
  const error = dateError(data);
  if (error) return res.status(400).json({ message: error });
  const product = await Product.create({ ...data, userId: req.user.id });
  res.status(201).json(product);
};

export const getProducts = async (req, res) => {
  const { search, category, status = 'available', expiry, sort } = req.query;
  const filter = { userId: req.user.id };

  if (typeof search === 'string' && search.trim()) {
    const safe = search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: safe, $options: 'i' };
  }
  if (typeof category === 'string' && category) filter.category = category;
  if (STATUSES.includes(status)) filter.status = status;

  const today = todayIST();
  const soonEnd = addDays(today, SOON_DAYS);
  if (expiry === 'expired') filter.expiryDate = { $lt: today };
  if (expiry === 'soon') filter.expiryDate = { $gte: today, $lte: soonEnd };
  if (expiry === 'safe') filter.expiryDate = { $gt: soonEnd };

  const products = await Product.find(filter).sort({ expiryDate: sort === 'desc' ? -1 : 1 });
  res.json(products);
};

export const getProduct = async (req, res) => {
  const product = await findOwned(req);
  if (!product) return missing(res);
  res.json(product);
};

export const updateProduct = async (req, res) => {
  const product = await findOwned(req);
  if (!product) return missing(res);
  product.set(pick(req.body));
  const error = dateError(product);
  if (error) return res.status(400).json({ message: error });
  await product.save();
  res.json(product);
};

export const updateStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const product = await findOwned(req);
  if (!product) return missing(res);
  product.status = status;
  await product.save();
  res.json(product);
};

export const deleteProduct = async (req, res) => {
  const product = await findOwned(req);
  if (!product) return missing(res);
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
};
