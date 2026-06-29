const { ObjectId } = require('mongodb');

class Restaurant {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.name = data.name;
    this.description = data.description || '';
    this.image = data.image || null;
    this.address = data.address || '';
    this.rating = data.rating || 0;
    this.reviews_count = data.reviews_count || 0;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
  }
}

module.exports = Restaurant;
