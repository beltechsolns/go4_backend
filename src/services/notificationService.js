const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const Notification = require('../models/Notification');

class NotificationService {
  async getNotifications(userId, page = 1, limit = 20) {
    const db = getDB();
    const collection = db.collection('notifications');
    const skip = (page - 1) * limit;

    const filter = { user_id: new ObjectId(userId) };
    const notifications = await collection
      .find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await collection.countDocuments(filter);

    return {
      notifications,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async markAsRead(userId, notificationId) {
    const db = getDB();
    const collection = db.collection('notifications');

    const result = await collection.updateOne(
      {
        _id: new ObjectId(notificationId),
        user_id: new ObjectId(userId),
      },
      { $set: { read: true } }
    );

    if (result.matchedCount === 0) {
      throw new Error('Notification not found');
    }

    return { success: true };
  }

  async createNotification(userId, title, message) {
    const db = getDB();
    const collection = db.collection('notifications');

    const notification = new Notification({
      user_id: userId,
      title,
      message,
    });

    const result = await collection.insertOne(notification);
    notification._id = result.insertedId;
    return notification;
  }
}

module.exports = new NotificationService();
