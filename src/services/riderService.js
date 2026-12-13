const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

const DELIVERY_FEE = 50;
const ACTIVE_STATUSES = ['accepted', 'picked_up', 'in_transit', 'arrived'];

class RiderService {
  async getDashboard(riderId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const riderObjectId = new ObjectId(riderId);

    const [activeDeliveries, completedDeliveries, earningsAgg] = await Promise.all([
      ordersCollection.countDocuments({
        rider_id: riderObjectId,
        status: { $in: ACTIVE_STATUSES },
      }),
      ordersCollection.countDocuments({
        rider_id: riderObjectId,
        status: 'delivered',
      }),
      ordersCollection
        .aggregate([
          {
            $match: {
              rider_id: riderObjectId,
              status: 'delivered',
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: '$total_price' },
            },
          },
        ])
        .toArray(),
    ]);

    const earningsTotal = earningsAgg[0]?.total || 0;

    return {
      active_deliveries: activeDeliveries,
      completed_deliveries: completedDeliveries,
      earnings: Math.round(earningsTotal * 0.1 + completedDeliveries * DELIVERY_FEE),
    };
  }

  async getAvailableOrders(page = 1, limit = 10) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const skip = (page - 1) * limit;

    const filter = { status: 'pending', rider_id: null };
    const orders = await ordersCollection
      .find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await ordersCollection.countDocuments(filter);

    const hydrated = await Promise.all(orders.map((o) => this._enrichOrder(o)));

    return {
      orders: hydrated,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async _enrichOrder(order) {
    const db = getDB();
    const items = await db.collection('order_items').find({ order_id: order._id }).toArray();
    return {
      id: order._id,
      order_name: order.order_name || '',
      user_name: order.user_name || '',
      pickup_address: order.pickup_address,
      delivery_address: order.delivery_address,
      total_price: order.total_price,
      status: order.status,
      notes: order.notes || '',
      items_count: items.length,
      created_at: order.created_at,
    };
  }

  async getActiveOrders(riderId, page = 1, limit = 10) {
    return this._getRiderOrdersByStatus(riderId, ACTIVE_STATUSES, page, limit);
  }

  async getCompletedOrders(riderId, page = 1, limit = 10) {
    return this._getRiderOrdersByStatus(riderId, ['delivered'], page, limit);
  }

  async getOrderById(orderId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const orderItemsCollection = db.collection('order_items');

    const order = await ordersCollection.findOne({
      _id: new ObjectId(orderId),
    });

    if (!order) {
      throw new Error('Order not found');
    }

    const items = await orderItemsCollection
      .find({ order_id: order._id })
      .toArray();

    const productIds = items.map((i) => i.product_id).filter(Boolean);
    const products = productIds.length > 0
      ? await db.collection('products').find({ _id: { $in: productIds } }).toArray()
      : [];
    const productMap = {};
    for (const p of products) {
      productMap[p._id.toString()] = p;
    }

    const hydratedItems = items.map((item) => {
      const product = productMap[item.product_id?.toString()];
      return {
        ...item,
        product,
        product_name: product?.name || 'Unknown',
        product_image: product?.image || null,
      };
    });

    return { ...order, id: order._id, items: hydratedItems };
  }

  async getEarnings(riderId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const riderObjectId = new ObjectId(riderId);

    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const calcEarnings = async (since) => {
      const orders = await ordersCollection
        .find({
          rider_id: riderObjectId,
          status: 'delivered',
          updated_at: { $gte: since },
        })
        .toArray();

      return orders.reduce(
        (sum, order) => sum + Math.round(order.total_price * 0.1 + DELIVERY_FEE),
        0
      );
    };

    const [today, thisWeek, thisMonth, totalOrders] = await Promise.all([
      calcEarnings(startOfDay),
      calcEarnings(startOfWeek),
      calcEarnings(startOfMonth),
      ordersCollection.countDocuments({
        rider_id: riderObjectId,
        status: 'delivered',
      }),
    ]);

    const total = await calcEarnings(new Date(0));

    return {
      today,
      this_week: thisWeek,
      this_month: thisMonth,
      total,
      completed_count: totalOrders,
    };
  }

  async updateStatus(riderId, isOnline) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(riderId), role: 'rider' },
      {
        $set: {
          is_online: Boolean(isOnline),
          updated_at: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      throw new Error('Rider not found');
    }

    return { is_online: Boolean(isOnline) };
  }

  async acceptOrder(orderId, riderId) {
    const order = await this._updateRiderOrder(orderId, riderId, 'pending', {
      status: 'accepted',
      rider_id: new ObjectId(riderId),
    });
    return { message: 'Order accepted', status: order.status, id: order._id };
  }

  async startDelivery(orderId, riderId) {
    const order = await this._updateRiderOrder(orderId, riderId, 'accepted', {
      status: 'in_transit',
    });
    return { message: 'Delivery started', status: order.status, id: order._id };
  }

  async arriveOrder(orderId, riderId) {
    const order = await this._updateRiderOrder(orderId, riderId, 'in_transit', {
      status: 'arrived',
      arrived_at: new Date(),
    });

    // Create notification for customer
    try {
      const notificationService = require('./notificationService');
      await notificationService.createNotification(
        order.user_id,
        'Rider Arrived',
        'Your rider has arrived at your location.'
      );
    } catch (err) {
      // Notification failure should not block arrival
      console.error('Failed to create arrival notification:', err.message);
    }

    return { message: 'Rider arrived', status: order.status, id: order._id };
  }

  async completeDelivery(orderId, riderId) {
    const order = await this._updateRiderOrder(orderId, riderId, 'in_transit', {
      status: 'delivered',
    });
    return { message: 'Delivery completed', status: order.status, id: order._id };
  }

  async updateRiderLocation(riderId, latitude, longitude) {
    const db = getDB();
    const usersCollection = db.collection('users');

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(riderId), role: 'rider' },
      {
        $set: {
          latitude,
          longitude,
          location_updated_at: new Date(),
          updated_at: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      throw new Error('Rider not found');
    }

    return { latitude, longitude };
  }

  async _getRiderOrdersByStatus(riderId, statuses, page, limit) {
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const skip = (page - 1) * limit;

    const filter = {
      rider_id: new ObjectId(riderId),
      status: { $in: statuses },
    };

    const orders = await ordersCollection
      .find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await ordersCollection.countDocuments(filter);

    const hydrated = await Promise.all(orders.map((o) => this._enrichOrder(o)));
    return {
      orders: hydrated,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async _updateRiderOrder(orderId, riderId, expectedStatus, updateData) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const filter = {
      _id: new ObjectId(orderId),
      status: expectedStatus,
    };

    if (expectedStatus !== 'pending') {
      filter.rider_id = new ObjectId(riderId);
    }

    const result = await ordersCollection.updateOne(filter, {
      $set: { ...updateData, updated_at: new Date() },
    });

    if (result.matchedCount === 0) {
      throw new Error('Order not found or not available');
    }

    return ordersCollection.findOne({ _id: new ObjectId(orderId) });
  }
}

module.exports = new RiderService();
