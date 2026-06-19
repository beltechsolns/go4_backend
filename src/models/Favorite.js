const { ObjectId } = require('mongodb');

class Favorite {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.user_id = data.user_id ? new ObjectId(data.user_id) : null;
    this.product_id = data.product_id ? new ObjectId(data.product_id) : null;
    this.created_at = data.created_at || new Date();
  }
}

module.exports = Favorite;
