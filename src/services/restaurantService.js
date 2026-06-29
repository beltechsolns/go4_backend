const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const Restaurant = require('../models/Restaurant');

class RestaurantService {
  async getAll() {
    const db = getDB();
    return db.collection('restaurants').find({}).sort({ name: 1 }).toArray();
  }

  async getById(id) {
    const db = getDB();
    const restaurant = await db.collection('restaurants').findOne({ _id: new ObjectId(id) });
    if (!restaurant) throw new Error('Restaurant not found');
    return restaurant;
  }

  async create(data) {
    const db = getDB();
    const restaurant = new Restaurant(data);
    const result = await db.collection('restaurants').insertOne(restaurant);
    restaurant._id = result.insertedId;
    return restaurant;
  }

  async getProductsByRestaurant(restaurantId, page = 1, limit = 50) {
    const db = getDB();
    const skip = (page - 1) * limit;
    const filter = { restaurant_id: new ObjectId(restaurantId) };

    const [products, total] = await Promise.all([
      db.collection('products').find(filter).skip(skip).limit(limit).toArray(),
      db.collection('products').countDocuments(filter),
    ]);

    return {
      products,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }
}

module.exports = new RestaurantService();
