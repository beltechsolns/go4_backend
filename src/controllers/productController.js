const { successResponse, badRequest, notFound } = require('../utils/response');
const {
  toPublicUrl,
  getFilePath,
  formatProduct,
  formatCategory,
} = require('../utils/url');
const fileStorageService = require('../services/fileStorageService');
const productService = require('../services/productService');

async function saveUploadedImage(file) {
  const fileId = await fileStorageService.saveImage(
    file.buffer,
    file.mimetype,
    file.originalname
  );

  return getFilePath(fileId);
}

exports.getCategories = async (req, res) => {
  try {
    const categories = await productService.getAllCategories();
    const formatted = categories.map((category) => formatCategory(category, req));

    successResponse(res, {
      categories: formatted,
      count: formatted.length,
    });
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { category_id, page = 1, limit = 10, search } = req.query;

    const result = await productService.getProducts(
      category_id,
      parseInt(page),
      parseInt(limit),
      search
    );

    successResponse(res, {
      ...result,
      products: result.products.map((product) => formatProduct(product, req)),
    });
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getProductByID = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productService.getProductByID(id);
    successResponse(res, formatProduct(product, req));
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.getCategoryByID = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await productService.getCategoryByID(id);
    successResponse(res, formatCategory(category, req));
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, category_id } = req.body;

    if (!name || !description || !price || !category_id) {
      return badRequest(res, 'Name, description, price, and category_id are required');
    }

    if (!req.file) {
      return badRequest(res, 'Product image is required');
    }

    const imagePath = await saveUploadedImage(req.file);
    const product = await productService.createProduct(
      name,
      description,
      parseFloat(price),
      category_id,
      imagePath
    );

    successResponse(res, formatProduct(product, req), 'Product created', 201);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.uploadProductImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return badRequest(res, 'Product image is required');
    }

    const imagePath = await saveUploadedImage(req.file);
    const product = await productService.updateProductImage(id, imagePath);

    successResponse(res, formatProduct(product, req), 'Product image updated');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};
