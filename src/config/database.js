const { MongoClient } = require('mongodb');

let db = null;

const connectDB = async () => {
  if (db) return db;

  try {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();
    console.log('MongoDB connected successfully');

    await client.db('admin').command({ ping: 1 });
    db = client.db(process.env.MONGODB_DATABASE);

    await createIndexes(db);
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const createIndexes = async (database) => {
  try {
    // Gracefully handle index name conflicts
    const safeCreateIndex = async (collection, keys, options) => {
      try {
        await database.collection(collection).createIndex(keys, options);
      } catch (err) {
        if (err.code === 86) {
          // Index name conflict — drop old and retry
          const name = Object.keys(keys).join('_');
          await database.collection(collection).dropIndex(name);
          await database.collection(collection).createIndex(keys, options);
        } else {
          throw err;
        }
      }
    };

    await Promise.all([
      safeCreateIndex('users', { email: 1 }, { unique: true }),
      safeCreateIndex('users', { phone: 1 }, { unique: true, sparse: true }),
      safeCreateIndex('products', { category_id: 1 }),
      safeCreateIndex('products', { restaurant_id: 1 }),
      safeCreateIndex('products', { isSpecialOffer: 1 }),
      safeCreateIndex('products', { available: 1 }),
      safeCreateIndex('products', { name: 'text' }),
      safeCreateIndex('cart_items', { user_id: 1 }),
      safeCreateIndex('cart_items', { product_id: 1 }),
      safeCreateIndex('orders', { user_id: 1, created_at: -1 }),
      safeCreateIndex('orders', { status: 1 }),
      safeCreateIndex('orders', { rider_id: 1, status: 1 }),
      safeCreateIndex('favorites', { user_id: 1 }),
      safeCreateIndex('locations', { user_id: 1 }),
      safeCreateIndex('ratings', { restaurant_id: 1, user_id: 1 }, { unique: true }),
      safeCreateIndex('restaurants', { name: 1 }),
      safeCreateIndex('password_resets', { user_id: 1 }),
      safeCreateIndex('password_resets', { expires_at: 1 }, { expireAfterSeconds: 0 }),
    ]);

    console.log('Database indexes created');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
};

const getDB = () => {
  if (!db) throw new Error('Database not connected');
  return db;
};

module.exports = { connectDB, getDB };
