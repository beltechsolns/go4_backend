const { ObjectId } = require('mongodb');

class Rating {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.restaurant_id = data.restaurant_id ? new ObjectId(data.restaurant_id) : null;
    this.user_id = data.user_id ? new ObjectId(data.user_id) : null;
    this.rating = Math.min(5, Math.max(1, data.rating || 5));
    this.created_at = data.created_at || new Date();
  }
}

module.exports = Rating;
