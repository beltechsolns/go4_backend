const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

class RiderService {
  async getDashboard(riderId) {
    const db = getDB();
    const ordersCollection = db.collection('orders');

    const [activeDeliveries, completedToday, availableOrders] = await Promise.all([
      ordersCollection.countDocuments({
        rider_id: new ObjectId(riderId),
        status: { $in: ['accepted', 'picked_up', 'in_transit'] },
      }),
      ordersCollection.countDocuments({
        rider_id: new ObjectId(riderId),
        status: 'delivered',
        updated_at: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      }),
      ordersCollection.countDocuments({
        status: 'pending',
        rider_id: null,
      }),
    ]);

    return { activeDeliveries, completedToday, availableOrders };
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

    return {
      orders,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    };
  }

  async acceptOrder(orderId, riderId) {
    return this._updateRiderOrder(orderId, riderId, 'pending', {
      status: 'accepted',
      rider_id: new ObjectId(riderId),
    });
  }

  async startDelivery(orderId, riderId) {
    return this._updateRiderOrder(orderId, riderId, 'accepted', {
      status: 'in_transit',
    });
  }

  async completeDelivery(orderId, riderId) {
    return this._updateRiderOrder(orderId, riderId, 'in_transit', {
      status: 'delivered',
    });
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
