import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import { syncNotifications } from '../services/notificationService.js';

export const getNotifications = async (req, res) => {
  res.json(await syncNotifications(req.user.id));
};

export const markRead = async (req, res) => {
  const { id } = req.params;
  const updated = mongoose.isValidObjectId(id)
    ? await Notification.updateOne({ _id: id, userId: req.user.id }, { isRead: true })
    : null;
  if (!updated?.matchedCount) return res.status(404).json({ message: 'Notification not found' });
  res.json({ message: 'Marked as read' });
};

export const markAllRead = async (req, res) => {
  await Notification.updateMany({ userId: req.user.id }, { isRead: true });
  res.json({ message: 'All marked as read' });
};
