const { ObjectId } = require('mongodb');

class Notification {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.user_id = data.user_id ? new ObjectId(data.user_id) : null;
    this.title = data.title;
    this.message = data.message;
    this.read = data.read || false;
    this.created_at = data.created_at || new Date();
  }
}

module.exports = Notification;
