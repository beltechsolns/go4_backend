const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const Location = require('../models/Location');

class LocationService {
  async getLocations(userId) {
    const db = getDB();
    const locationsCollection = db.collection('locations');

    const locations = await locationsCollection
      .find({ user_id: new ObjectId(userId) })
      .toArray();

    return locations;
  }

  async saveLocation(userId, latitude, longitude, label, address) {
    const db = getDB();
    const locationsCollection = db.collection('locations');

    const newLocation = new Location({
      user_id: userId,
      latitude,
      longitude,
      label,
      address,
    });

    const result = await locationsCollection.insertOne(newLocation);
    newLocation._id = result.insertedId;

    return newLocation;
  }

  async updateLocation(userId, locationId, latitude, longitude, label, address) {
    const db = getDB();
    const locationsCollection = db.collection('locations');

    const result = await locationsCollection.updateOne(
      {
        _id: new ObjectId(locationId),
        user_id: new ObjectId(userId),
      },
      {
        $set: {
          latitude,
          longitude,
          label,
          address,
          updated_at: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      throw new Error('Location not found');
    }

    return { success: true };
  }

  async deleteLocation(userId, locationId) {
    const db = getDB();
    const locationsCollection = db.collection('locations');

    const result = await locationsCollection.deleteOne({
      _id: new ObjectId(locationId),
      user_id: new ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new Error('Location not found');
    }

    return { success: true };
  }
}

module.exports = new LocationService();
