const { ObjectId } = require('mongodb');

class Location {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.user_id = data.user_id ? new ObjectId(data.user_id) : null;
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.label = data.label || 'Home'; // Home, Work, Other
    this.address = data.address;
    this.is_default = data.is_default || false;
    this.created_at = data.created_at || new Date();
    this.updated_at = data.updated_at || new Date();
  }
}

module.exports = Location;
