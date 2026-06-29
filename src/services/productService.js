const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const { Category, Product } = require('../models/Product');

class ProductService {
  async getAllCategories() {
    const db = getDB();
    return db.collection('categories').find({}).toArray();
  }

  async getCategoryByID(categoryId) {
    const db = getDB();
    const category = await db.collection('categories').findOne({ _id: new ObjectId(categoryId) });
    if (!category) throw new Error('Category not found');
    return category;
  }

  async getProducts(categoryId = null, page = 1, limit = 10, search = null) {
    const db = getDB();
    const skip = (page - 1) * limit;
    const filter = {};

    if (categoryId) filter.category_id = new ObjectId(categoryId);
    if (search) filter.$text = { $search: search };

    const [products, total] = await Promise.all([
      db.collection('products').find(filter).skip(skip).limit(limit).toArray(),
      db.collection('products').countDocuments(filter),
    ]);

    return { products, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
  }

  async getSpecialOffers(page = 1, limit = 20) {
    const db = getDB();
    const skip = (page - 1) * limit;
    const filter = { isSpecialOffer: true, available: true };

    const [products, total] = await Promise.all([
      db.collection('products').find(filter).skip(skip).limit(limit).toArray(),
      db.collection('products').countDocuments(filter),
    ]);

    return { products, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
  }

  async getProductByID(productId) {
    const db = getDB();
    const product = await db.collection('products').findOne({ _id: new ObjectId(productId) });
    if (!product) throw new Error('Product not found');
    return product;
  }

  async createCategory(name, image, description) {
    const db = getDB();
    const newCategory = new Category({ name, image, description });
    const result = await db.collection('categories').insertOne(newCategory);
    newCategory._id = result.insertedId;
    return newCategory;
  }

  async createProduct(data) {
    const db = getDB();

    if (data.restaurant_id) {
      const restaurant = await db.collection('restaurants').findOne({ _id: new ObjectId(data.restaurant_id) });
      if (!restaurant) throw new Error('Restaurant not found');
    }

    const newProduct = new Product({
      name: data.name,
      description: data.description,
      price: data.price,
      discountPrice: data.discountPrice || null,
      category_id: data.category_id,
      restaurant_id: data.restaurant_id || null,
      image: data.image,
      isSpecialOffer: data.isSpecialOffer || false,
    });

    const result = await db.collection('products').insertOne(newProduct);
    newProduct._id = result.insertedId;
    return newProduct;
  }

  async updateProductImage(productId, image) {
    const db = getDB();
    const result = await db.collection('products').findOneAndUpdate(
      { _id: new ObjectId(productId) },
      { $set: { image, updated_at: new Date() } },
      { returnDocument: 'after' }
    );
    if (!result) throw new Error('Product not found');
    return result;
  }

  async toggleSpecialOffer(productId) {
    const db = getDB();
    const product = await db.collection('products').findOne({ _id: new ObjectId(productId) });
    if (!product) throw new Error('Product not found');

    const result = await db.collection('products').findOneAndUpdate(
      { _id: new ObjectId(productId) },
      { $set: { isSpecialOffer: !product.isSpecialOffer, updated_at: new Date() } },
      { returnDocument: 'after' }
    );
    return result;
  }
}

module.exports = new ProductService();
