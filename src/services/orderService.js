const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const { Order, OrderItem } = require('../models/Order');

class OrderService {
  async createOrder(userId, items, totalPrice, deliveryAddress, notes, pickupAddress) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const orderItemsCollection = db.collection('order_items');
    const cartCollection = db.collection('cart_items');

    // Generate an order name from product names
    const productIds = items.map((i) => i.product_id).filter(Boolean);
    const products = productIds.length > 0
      ? await db.collection('products').find({ _id: { $in: productIds } }).toArray()
      : [];
    const productNames = products.map((p) => p.name).filter(Boolean);
    const orderName = productNames.length > 0
      ? productNames.slice(0, 2).join(', ') + (productNames.length > 2 ? ` +${productNames.length - 2} more` : '')
      : `Order #${Date.now().toString(36).toUpperCase()}`;

    // Get user name for driver visibility
    const user = await db.collection('users').findOne({ _id: new ObjectId(userId) });

    // Auto-resolve pickup address from the first product's restaurant
    if (!pickupAddress && products.length > 0) {
      const firstProduct = products[0];
      if (firstProduct.restaurant_id) {
        const restaurant = await db.collection('restaurants').findOne({ _id: new ObjectId(firstProduct.restaurant_id) });
        if (restaurant?.address) {
          pickupAddress = restaurant.address;
        }
      }
    }

    const newOrder = new Order({
      user_id: userId,
      order_name: orderName,
      user_name: user?.name || 'Unknown',
      items,
      total_price: totalPrice,
      delivery_address: deliveryAddress,
      pickup_address: pickupAddress || '',
      notes,
    });

    const orderResult = await ordersCollection.insertOne(newOrder);
    newOrder._id = orderResult.insertedId;

    for (const item of items) {
      const orderItem = new OrderItem({
        order_id: newOrder._id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      });
      await orderItemsCollection.insertOne(orderItem);
    }

    await cartCollection.deleteMany({ user_id: new ObjectId(userId) });

    return this._hydrateOrder(newOrder._id, userId);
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

    const [orders, total] = await Promise.all([
      ordersCollection.find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
      ordersCollection.countDocuments(filter),
    ]);

    const hydrated = await Promise.all(orders.map((o) => this._hydrateOrderItems(o)));

    return { orders: hydrated, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
  }

  async getOrderByID(orderId, userId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const order = await ordersCollection.findOne({
      _id: new ObjectId(orderId),
      user_id: new ObjectId(userId),
    });

    if (!order) throw new Error('Order not found');
    return this._hydrateOrderItems(order);
  }

  async updateOrderStatus(orderId, status, riderId = null) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const updateData = { status, updated_at: new Date() };
    if (riderId) updateData.rider_id = new ObjectId(riderId);

    const result = await ordersCollection.updateOne(
      { _id: new ObjectId(orderId) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) throw new Error('Order not found');
    return { success: true };
  }

  async cancelOrder(orderId, userId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const result = await ordersCollection.updateOne(
      { _id: new ObjectId(orderId), user_id: new ObjectId(userId) },
      { $set: { status: 'cancelled', updated_at: new Date() } }
    );

    if (result.matchedCount === 0) throw new Error('Order not found');
    return { success: true };
  }

  async getPendingOrders(page = 1, limit = 10) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      ordersCollection.find({ status: 'pending' }).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
      ordersCollection.countDocuments({ status: 'pending' }),
    ]);

    const hydrated = await Promise.all(orders.map((o) => this._hydrateOrderItems(o)));
    return { orders: hydrated, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
  }

  async getDeliveredOrders(userId, page = 1, limit = 10) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const skip = (page - 1) * limit;
    const filter = { user_id: new ObjectId(userId), status: 'delivered' };

    const [orders, total] = await Promise.all([
      ordersCollection.find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
      ordersCollection.countDocuments(filter),
    ]);

    const hydrated = await Promise.all(orders.map((o) => this._hydrateOrderItems(o)));
    return { orders: hydrated, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
  }

  async _hydrateOrder(orderId, userId) {
    const db = getDB();
    const order = await db.collection('orders').findOne({
      _id: new ObjectId(orderId),
      user_id: new ObjectId(userId),
    });
    if (!order) throw new Error('Order not found');
    return this._hydrateOrderItems(order);
  }

  async _hydrateOrderItems(order) {
    const db = getDB();
    const items = await db.collection('order_items').find({ order_id: order._id }).toArray();

    const productIds = items.map((i) => i.product_id).filter(Boolean);
    const products = productIds.length > 0
      ? await db.collection('products').find({ _id: { $in: productIds } }).toArray()
      : [];
    const productMap = {};
    for (const p of products) {
      productMap[p._id.toString()] = p;
    }

    order.items = items.map((item) => {
      const product = productMap[item.product_id?.toString()];
      return {
        ...item,
        product,
        product_name: product?.name || 'Unknown',
        product_image: product?.image || null,
      };
    });

    return order;
  }
}

module.exports = new OrderService();
