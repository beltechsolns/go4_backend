const { ObjectId } = require('mongodb');
const crypto = require('crypto');
const { getDB } = require('../config/database');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const { hashPassword, comparePassword } = require('../utils/password');
const emailService = require('./emailService');

class AuthService {
  async register(name, email, phone, password, role = 'customer') {
    const db = getDB();
    const usersCollection = db.collection('users');

    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) throw new Error('Email already registered');

    const hashedPassword = await hashPassword(password);
    const newUser = new User({
      name, email, phone,
      password: hashedPassword,
      role: ['customer', 'rider'].includes(role) ? role : 'customer',
    });

    const result = await usersCollection.insertOne(newUser);
    newUser._id = result.insertedId;
    return newUser;
  }

  async login(email, password) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({ email });
    if (!user) throw new Error('Invalid credentials');

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) throw new Error('Invalid credentials');

    return user;
  }

  async getUserByID(userId) {
    const db = getDB();
    const user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
    if (!user) throw new Error('User not found');
    return user;
  }

  async getUserByEmail(email) {
    const db = getDB();
    return db.collection('users').findOne({ email });
  }

  async forgotPassword(email) {
    const db = getDB();
    const user = await db.collection('users').findOne({ email });

    if (!user) return { success: true };

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const reset = new PasswordReset({
      user_id: user._id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 30 * 60 * 1000),
    });

    await db.collection('password_resets').insertOne(reset);

    try {
      await emailService.sendPasswordResetEmail(email, rawToken);
    } catch (err) {
      console.error('[AuthService] Failed to send reset email:', err.message);
    }

    return { success: true };
  }

  async resetPassword(rawToken, newPassword) {
    const db = getDB();
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const reset = await db.collection('password_resets').findOne({
      token_hash: tokenHash,
      used_at: null,
      expires_at: { $gt: new Date() },
    });

    if (!reset) throw new Error('Invalid or expired reset token');

    const hashedPassword = await hashPassword(newPassword);

    await db.collection('users').updateOne(
      { _id: reset.user_id },
      { $set: { password: hashedPassword, updated_at: new Date() } }
    );

    await db.collection('password_resets').updateOne(
      { _id: reset._id },
      { $set: { used_at: new Date() } }
    );

    await db.collection('password_resets').updateMany(
      { user_id: reset.user_id, _id: { $ne: reset._id }, used_at: null },
      { $set: { used_at: new Date() } }
    );

    return { success: true };
  }
}

module.exports = new AuthService();
