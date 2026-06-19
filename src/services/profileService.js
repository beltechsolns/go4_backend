const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

class ProfileService {
  async getProfile(userId) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({
      _id: new ObjectId(userId),
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async updateProfile(userId, name, phone) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      { $set: { name, phone, updated_at: new Date() } }
    );

    if (result.matchedCount === 0) {
      throw new Error('User not found');
    }

    return { success: true };
  }

  async updateAvatar(userId, avatarPath) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(userId) },
      { $set: { avatar: avatarPath, updated_at: new Date() } }
    );

    if (result.matchedCount === 0) {
      throw new Error('User not found');
    }

    return { success: true };
  }
}

module.exports = new ProfileService();
