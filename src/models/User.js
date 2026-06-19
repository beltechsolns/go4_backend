const { ObjectId } = require('mongodb');

class User {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone;
    this.password = data.password; // hashed
    this.role = data.role || 'customer'; // customer or rider
    this.avatar = data.avatar || null;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
  }

  toJSON() {
    const { password, ...rest } = this;
    return rest;
  }
}

module.exports = User;
