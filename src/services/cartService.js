const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const CartItem = require('../models/CartItem');

class CartService {
  async getCart(userId) {
    const db = getDB();
    const cartCollection = db.collection('cart_items');
    const productsCollection = db.collection('products');

    const cartItems = await cartCollection
      .find({ user_id: new ObjectId(userId) })
      .toArray();

    // Get product details for each cart item
    const cart = await Promise.all(
      cartItems.map(async (item) => {
        const product = await productsCollection.findOne({
          _id: item.product_id,
        });
        return {
          ...item,
          product,
        };
      })
    );

    return cart;
  }

  async addToCart(userId, productId, quantity) {
    const db = getDB();
    const cartCollection = db.collection('cart_items');

    // Check if item already in cart
    const existingItem = await cartCollection.findOne({
      user_id: new ObjectId(userId),
      product_id: new ObjectId(productId),
    });

    if (existingItem) {
      // Update quantity
      await cartCollection.updateOne(
        { _id: existingItem._id },
        { $inc: { quantity } }
      );
      return existingItem;
    }

    const newCartItem = new CartItem({
      user_id: userId,
      product_id: productId,
      quantity,
    });

    const result = await cartCollection.insertOne(newCartItem);
    newCartItem._id = result.insertedId;

    return newCartItem;
  }

  async updateCartItem(userId, cartItemId, quantity) {
    const db = getDB();
    const cartCollection = db.collection('cart_items');

    const result = await cartCollection.updateOne(
      {
        _id: new ObjectId(cartItemId),
        user_id: new ObjectId(userId),
      },
      { $set: { quantity, updated_at: new Date() } }
    );

    if (result.matchedCount === 0) {
      throw new Error('Cart item not found');
    }

    return { success: true };
  }

  async removeCartItem(userId, cartItemId) {
    const db = getDB();
    const cartCollection = db.collection('cart_items');

    const result = await cartCollection.deleteOne({
      _id: new ObjectId(cartItemId),
      user_id: new ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new Error('Cart item not found');
    }

    return { success: true };
  }

  async clearCart(userId) {
    const db = getDB();
    const cartCollection = db.collection('cart_items');

    await cartCollection.deleteMany({
      user_id: new ObjectId(userId),
    });

    return { success: true };
  }
}

module.exports = new CartService();
