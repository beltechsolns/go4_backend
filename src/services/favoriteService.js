const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const Favorite = require('../models/Favorite');

class FavoriteService {
  async getFavorites(userId) {
    const db = getDB();
    const favoritesCollection = db.collection('favorites');
    const productsCollection = db.collection('products');

    const favorites = await favoritesCollection
      .find({ user_id: new ObjectId(userId) })
      .toArray();

    // Get product details for each favorite
    const favoritesWithProducts = await Promise.all(
      favorites.map(async (favorite) => {
        const product = await productsCollection.findOne({
          _id: favorite.product_id,
        });
        return {
          ...favorite,
          product,
        };
      })
    );

    return favoritesWithProducts;
  }

  async addFavorite(userId, productId) {
    const db = getDB();
    const favoritesCollection = db.collection('favorites');

    // Check if already favorited
    const existing = await favoritesCollection.findOne({
      user_id: new ObjectId(userId),
      product_id: new ObjectId(productId),
    });

    if (existing) {
      throw new Error('Already added to favorites');
    }

    const newFavorite = new Favorite({
      user_id: userId,
      product_id: productId,
    });

    const result = await favoritesCollection.insertOne(newFavorite);
    newFavorite._id = result.insertedId;

    return newFavorite;
  }

  async removeFavorite(userId, favoriteId) {
    const db = getDB();
    const favoritesCollection = db.collection('favorites');

    const result = await favoritesCollection.deleteOne({
      _id: new ObjectId(favoriteId),
      user_id: new ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new Error('Favorite not found');
    }

    return { success: true };
  }

  async removeFavoriteByProductId(userId, productId) {
    const db = getDB();
    const favoritesCollection = db.collection('favorites');

    const result = await favoritesCollection.deleteOne({
      product_id: new ObjectId(productId),
      user_id: new ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new Error('Favorite not found');
    }

    return { success: true };
  }
}

module.exports = new FavoriteService();
