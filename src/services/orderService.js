const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const { Order, OrderItem } = require('../models/Order');

class OrderService {
  async createOrder(userId, items, totalPrice, deliveryAddress, notes, pickupAddress) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const orderItemsCollection = db.collection('order_items');
    const cartCollection = db.collection('cart_items');

    const newOrder = new Order({
      user_id: userId,
      items,
      total_price: totalPrice,
      delivery_address: deliveryAddress,
      pickup_address: pickupAddress || '',
      notes,
    });

    const orderResult = await ordersCollection.insertOne(newOrder);
    newOrder._id = orderResult.insertedId;

    // Create order items
    for (const item of items) {
      const orderItem = new OrderItem({
        order_id: newOrder._id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      });
      await orderItemsCollection.insertOne(orderItem);
    }

    // Clear cart
    await cartCollection.deleteMany({
      user_id: new ObjectId(userId),
    });

    return newOrder;
  }

  async getOrders(userId, page = 1, limit = 10, status = null) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const skip = (page - 1) * limit;

    const filter = { user_id: new ObjectId(userId) };
    if (status === 'active') {
      filter.status = { $in: ['accepted', 'picked_up', 'in_transit'] };
    } else if (status) {
      filter.status = status;
    }

    const orders = await ordersCollection
      .find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await ordersCollection.countDocuments(filter);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getOrderByID(orderId, userId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const orderItemsCollection = db.collection('order_items');

    const order = await ordersCollection.findOne({
      _id: new ObjectId(orderId),
      user_id: new ObjectId(userId),
    });

    if (!order) {
      throw new Error('Order not found');
    }

    const orderItems = await orderItemsCollection
      .find({ order_id: order._id })
      .toArray();

    order.items = orderItems;

    return order;
  }

  async updateOrderStatus(orderId, status, riderId = null) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const updateData = { status, updated_at: new Date() };
    if (riderId) {
      updateData.rider_id = new ObjectId(riderId);
    }

    const result = await ordersCollection.updateOne(
      { _id: new ObjectId(orderId) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      throw new Error('Order not found');
    }

    return { success: true };
  }

  async cancelOrder(orderId, userId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const result = await ordersCollection.updateOne(
      { _id: new ObjectId(orderId), user_id: new ObjectId(userId) },
      { $set: { status: 'cancelled', updated_at: new Date() } }
    );

    if (result.matchedCount === 0) {
      throw new Error('Order not found');
    }

    return { success: true };
  }

  async getPendingOrders(page = 1, limit = 10) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const skip = (page - 1) * limit;

    const orders = await ordersCollection
      .find({ status: 'pending' })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await ordersCollection.countDocuments({ status: 'pending' });

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getDeliveredOrders(userId, page = 1, limit = 10) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const skip = (page - 1) * limit;

    const orders = await ordersCollection
      .find({ user_id: new ObjectId(userId), status: 'delivered' })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await ordersCollection.countDocuments({
      user_id: new ObjectId(userId),
      status: 'delivered',
    });

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

module.exports = new OrderService();
