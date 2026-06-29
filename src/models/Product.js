const { ObjectId } = require('mongodb');

class Category {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.name = data.name;
    this.image = data.image;
    this.description = data.description || '';
    this.created_at = data.created_at || new Date();
  }
}

class Product {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.name = data.name;
    this.description = data.description;
    this.price = data.price;
    this.discountPrice = data.discountPrice || null;
    this.category_id = data.category_id ? new ObjectId(data.category_id) : null;
    this.restaurant_id = data.restaurant_id ? new ObjectId(data.restaurant_id) : null;
    this.image = data.image;
    this.rating = data.rating || 0;
    this.reviews_count = data.reviews_count || 0;
    this.available = data.available !== false;
    this.isSpecialOffer = data.isSpecialOffer || false;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
  }
}

module.exports = { Category, Product };
