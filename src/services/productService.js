const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const { Category, Product } = require('../models/Product');

class ProductService {
  async getAllCategories() {
    const db = getDB();
    const categoriesCollection = db.collection('categories');

    const categories = await categoriesCollection.find({}).toArray();
    return categories;
  }

  async getCategoryByID(categoryId) {
    const db = getDB();
    const categoriesCollection = db.collection('categories');

    const category = await categoriesCollection.findOne({
      _id: new ObjectId(categoryId),
    });

    if (!category) {
      throw new Error('Category not found');
    }

    return category;
  }

  async getProducts(categoryId = null, page = 1, limit = 10, search = null) {
    const db = getDB();
    const productsCollection = db.collection('products');

    const skip = (page - 1) * limit;
    let filter = {};

    if (categoryId) {
      filter.category_id = new ObjectId(categoryId);
    }

    if (search) {
      filter.$text = { $search: search };
    }

    const products = await productsCollection
      .find(filter)
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await productsCollection.countDocuments(filter);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getProductByID(productId) {
    const db = getDB();
    const productsCollection = db.collection('products');

    const product = await productsCollection.findOne({
      _id: new ObjectId(productId),
    });

    if (!product) {
      throw new Error('Product not found');
    }

    return product;
  }

  async createCategory(name, image, description) {
    const db = getDB();
    const categoriesCollection = db.collection('categories');

    const newCategory = new Category({
      name,
      image,
      description,
    });

    const result = await categoriesCollection.insertOne(newCategory);
    newCategory._id = result.insertedId;

    return newCategory;
  }

  async createProduct(name, description, price, categoryId, image) {
    const db = getDB();
    const productsCollection = db.collection('products');

    const newProduct = new Product({
      name,
      description,
      price,
      category_id: categoryId,
      image,
    });

    const result = await productsCollection.insertOne(newProduct);
    newProduct._id = result.insertedId;

    return newProduct;
  }

  async updateProductImage(productId, image) {
    const db = getDB();
    const productsCollection = db.collection('products');

    const result = await productsCollection.findOneAndUpdate(
      { _id: new ObjectId(productId) },
      { $set: { image, updated_at: new Date() } },
      { returnDocument: 'after' }
    );

    if (!result) {
      throw new Error('Product not found');
    }

    return result;
  }
}

module.exports = new ProductService();
