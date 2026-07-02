const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const Rating = require('../models/Rating');

class RatingService {
  async rateRestaurant(restaurantId, userId, score) {
    const db = getDB();
    const ratingsCollection = db.collection('ratings');
    const restaurantsCollection = db.collection('restaurants');

    const restaurant = await restaurantsCollection.findOne({ _id: new ObjectId(restaurantId) });
    if (!restaurant) throw new Error('Restaurant not found');

    const existing = await ratingsCollection.findOne({
      restaurant_id: new ObjectId(restaurantId),
      user_id: new ObjectId(userId),
    });

    if (existing) {
      await ratingsCollection.updateOne(
        { _id: existing._id },
        { $set: { rating: score } }
      );
    } else {
      const rating = new Rating({
        restaurant_id: restaurantId,
        user_id: userId,
        rating: score,
      });
      await ratingsCollection.insertOne(rating);
    }

    const stats = await this.getRestaurantStats(restaurantId);
    return stats;
  }

  async getRestaurantStats(restaurantId) {
    const db = getDB();
    const ratingsCollection = db.collection('ratings');

    const stats = await ratingsCollection.aggregate([
      { $match: { restaurant_id: new ObjectId(restaurantId) } },
      {
        $group: {
          _id: '$restaurant_id',
          average: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]).toArray();

    if (stats.length === 0) {
      return { average: 0, count: 0 };
    }

    return {
      average: Math.round(stats[0].average * 10) / 10,
      count: stats[0].count,
    };
  }
}

module.exports = new RatingService();
