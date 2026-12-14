import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Notification from '../models/Notification.js';
import { emailReady, sendEmail } from '../utils/sendEmail.js';

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const badPassword = (p) => typeof p !== 'string' || p.length < 8 || Buffer.byteLength(p) > 72;

const WEEK = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
});

const sendSession = (res, user, code) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res
    .cookie('token', token, { ...cookieOptions(), maxAge: WEEK })
    .status(code)
    .json({ user: { id: user._id, name: user.name, email: user.email } });
};

export const register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: 'Enter a valid email' });
  }
  if (badPassword(password)) {
    return res.status(400).json({ message: 'Password must be 8 to 72 characters' });
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash });
  sendSession(res, user, 201);
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  sendSession(res, user, 200);
};

export const logout = (req, res) => {
  res.clearCookie('token', cookieOptions()).json({ message: 'Logged out' });
};

export const me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: 'Please log in' });
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Email is required' });
  }
  if (!emailReady()) {
    return res.status(503).json({ message: 'Password reset email is not set up yet' });
  }

  // Same reply whether or not the account exists, so emails can't be probed.
  res.json({ message: 'If that email has an account, a reset link has been sent. Check spam too.' });

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return;
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha256(token); // only the hash is stored
    user.resetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const base = process.env.APP_URL || 'http://localhost:5173';
    await sendEmail({
      to: user.email,
      subject: 'Reset your Expyro password',
      text: `Open this link to set a new password (valid for 30 minutes):\n\n${base}/reset-password?token=${token}\n\nIf you did not ask for this, ignore this email.`,
    });
  } catch (err) {
    console.error(err.message);
  }
};

export const resetPassword = async (req, res) => {
  const { token, password } = req.body || {};
  if (badPassword(password)) {
    return res.status(400).json({ message: 'Password must be 8 to 72 characters' });
  }
  // Finding and clearing in one step means a link works only once.
  const user =
    typeof token === 'string' && token
      ? await User.findOneAndUpdate(
          { resetTokenHash: sha256(token), resetExpires: { $gt: new Date() } },
          { password: await bcrypt.hash(password, 10), $unset: { resetTokenHash: 1, resetExpires: 1 } }
        )
      : null;
  if (!user) return res.status(400).json({ message: 'This reset link is invalid or has expired' });
  res.json({ message: 'Password changed. You can log in now.' });
};

export const updateProfile = async (req, res) => {
  const { name } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 60) {
    return res.status(400).json({ message: 'Name must be 1 to 60 characters' });
  }
  const user = await User.findById(req.user.id);
  user.name = name.trim();
  await user.save();
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
};

const passwordMatches = async (userId, password) => {
  const user = await User.findById(userId).select('+password');
  return typeof password === 'string' && (await bcrypt.compare(password, user.password)) ? user : null;
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (badPassword(newPassword)) {
    return res.status(400).json({ message: 'New password must be 8 to 72 characters' });
  }
  const user = await passwordMatches(req.user.id, currentPassword);
  if (!user) return res.status(400).json({ message: 'Current password is wrong' });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password changed' });
};

export const deleteAccount = async (req, res) => {
  const user = await passwordMatches(req.user.id, req.body?.password);
  if (!user) return res.status(400).json({ message: 'Password is wrong' });
  await Product.deleteMany({ userId: user._id });
  await Notification.deleteMany({ userId: user._id });
  await user.deleteOne();
  res.clearCookie('token', cookieOptions()).json({ message: 'Account deleted' });
};
