const { MongoClient } = require('mongodb');

let db = null;

const connectDB = async () => {
  if (db) {
    return db;
  }

  try {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    await client.connect();
    console.log('✅ MongoDB connected successfully');

    // Ping to verify connection
    await client.db('admin').command({ ping: 1 });

    db = client.db(process.env.MONGODB_DATABASE);

    // Create indexes for better performance
    await createIndexes(db);

    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const createIndexes = async (database) => {
  try {
    // Users collection
    await database.collection('users').createIndex({ email: 1 }, { unique: true });
    await database.collection('users').createIndex({ phone: 1 });

    // Products collection
    await database.collection('products').createIndex({ category_id: 1 });
    await database.collection('products').createIndex({ name: 'text' });

    // Cart items collection
    await database.collection('cart_items').createIndex({ user_id: 1 });
    await database.collection('cart_items').createIndex({ product_id: 1 });

    // Orders collection
    await database.collection('orders').createIndex({ user_id: 1 });
    await database.collection('orders').createIndex({ status: 1 });

    // Favorites collection
    await database.collection('favorites').createIndex({ user_id: 1 });

    // Locations collection
    await database.collection('locations').createIndex({ user_id: 1 });

    console.log('✅ Database indexes created');
  } catch (error) {
    console.error('⚠️  Error creating indexes:', error);
  }
};

const getDB = () => {
  if (!db) {
    throw new Error('Database not connected');
  }
  return db;
};

module.exports = { connectDB, getDB };
