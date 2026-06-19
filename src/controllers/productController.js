const { successResponse, badRequest, notFound } = require('../utils/response');
const productService = require('../services/productService');

exports.getCategories = async (req, res) => {
  try {
    const categories = await productService.getAllCategories();
    successResponse(res, categories);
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

    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getProductByID = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productService.getProductByID(id);
    successResponse(res, product);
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
    successResponse(res, category);
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};
