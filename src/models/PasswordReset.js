const { ObjectId } = require('mongodb');

class PasswordReset {
  constructor(data) {
    this._id = data._id || new ObjectId();
    this.user_id = data.user_id ? new ObjectId(data.user_id) : null;
    this.token_hash = data.token_hash;
    this.expires_at = data.expires_at || new Date(Date.now() + 30 * 60 * 1000);
    this.used_at = data.used_at || null;
    this.created_at = data.created_at || new Date();
  }
}

module.exports = PasswordReset;
