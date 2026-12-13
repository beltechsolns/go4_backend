const { ObjectId } = require('mongodb');

class Order {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.user_id = data.user_id ? new ObjectId(data.user_id) : null;
    this.rider_id = data.rider_id ? new ObjectId(data.rider_id) : null;
    this.order_name = data.order_name || '';
    this.user_name = data.user_name || '';
    this.items = data.items || [];
    this.total_price = data.total_price || 0;
    this.delivery_address = data.delivery_address;
    this.pickup_address = data.pickup_address || '';
    this.status = data.status || 'pending'; // pending, accepted, picked_up, in_transit, arrived, delivered, cancelled
    this.notes = data.notes || '';
    this.arrived_at = data.arrived_at || null;
    this.delivered_at = data.delivered_at || null;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
  }
}

class OrderItem {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.order_id = data.order_id ? new ObjectId(data.order_id) : null;
    this.product_id = data.product_id ? new ObjectId(data.product_id) : null;
    this.quantity = data.quantity || 1;
    this.price = data.price || 0;
    this.created_at = data.created_at || new Date();
  }
}

module.exports = { Order, OrderItem };
