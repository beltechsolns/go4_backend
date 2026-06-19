const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/password');

class AuthService {
  async register(name, email, phone, password, role = 'customer') {
    const db = getDB();
    const usersCollection = db.collection('users');

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const newUser = new User({
      name,
      email,
      phone,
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
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    return user;
  }

  async getUserByID(userId) {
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

  async getUserByEmail(email) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({ email });
    return user;
  }
}

module.exports = new AuthService();
