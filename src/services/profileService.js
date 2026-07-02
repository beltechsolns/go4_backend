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

  async updateProfile(userId, updates) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const allowedFields = ['name', 'phone'];
    const setData = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        setData[field] = updates[field];
      }
    }

    if (Object.keys(setData).length === 0) {
      throw new Error('No valid fields to update');
    }

    setData.updated_at = new Date();

    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(userId) },
      { $set: setData },
      { returnDocument: 'after' }
    );

    if (!result) {
      throw new Error('User not found');
    }

    return result;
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
