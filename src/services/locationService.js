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

    const existingCount = await locationsCollection.countDocuments({
      user_id: new ObjectId(userId),
    });

    const newLocation = new Location({
      user_id: userId,
      latitude,
      longitude,
      label,
      address,
      is_default: existingCount === 0,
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

  async getCurrentAddress(userId) {
    const db = getDB();
    const locationsCollection = db.collection('locations');

    let location = await locationsCollection.findOne({
      user_id: new ObjectId(userId),
      is_default: true,
    });

    if (!location) {
      location = await locationsCollection.findOne(
        { user_id: new ObjectId(userId) },
        { sort: { updated_at: -1 } }
      );
    }

    if (!location) {
      throw new Error('No saved address found');
    }

    return location;
  }

  async upsertCurrentAddress(userId, latitude, longitude, label, address) {
    const db = getDB();
    const locationsCollection = db.collection('locations');

    const existing = await locationsCollection.findOne({
      user_id: new ObjectId(userId),
      is_default: true,
    });

    if (existing) {
      await locationsCollection.updateOne(
        { _id: existing._id },
        {
          $set: {
            latitude,
            longitude,
            label: label || existing.label || 'Home',
            address,
            updated_at: new Date(),
          },
        }
      );
      return locationsCollection.findOne({ _id: existing._id });
    }

    const newLocation = new Location({
      user_id: userId,
      latitude,
      longitude,
      label: label || 'Home',
      address,
      is_default: true,
    });

    const result = await locationsCollection.insertOne(newLocation);
    newLocation._id = result.insertedId;
    return newLocation;
  }
}

module.exports = new LocationService();
