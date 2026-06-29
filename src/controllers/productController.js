const { successResponse, badRequest, notFound } = require('../utils/response');
const { getFilePath } = require('../utils/url');
const { serializeProduct, serializeCategory } = require('../utils/image');
const fileStorageService = require('../services/fileStorageService');
const productService = require('../services/productService');
const asyncHandler = require('../utils/asyncHandler');

async function saveUploadedImage(file) {
  const fileId = await fileStorageService.saveImage(file.buffer, file.mimetype, file.originalname);
  return getFilePath(fileId);
}

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await productService.getAllCategories();
  const formatted = categories.map((c) => serializeCategory(c, req));
  successResponse(res, { categories: formatted, count: formatted.length });
});

exports.getProducts = asyncHandler(async (req, res) => {
  const { category_id, page = 1, limit = 10, search } = req.query;
  const result = await productService.getProducts(category_id, parseInt(page), parseInt(limit), search);
  successResponse(res, {
    ...result,
    products: result.products.map((p) => serializeProduct(p, req)),
  });
});

exports.getSpecialOffers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const result = await productService.getSpecialOffers(parseInt(page), parseInt(limit));
  const offers = result.products.map((p) => ({
    id: p._id,
    name: p.name,
    price: p.price,
    discountPrice: p.discountPrice || null,
    image: serializeProduct(p, req).image,
    isSpecialOffer: true,
  }));
  successResponse(res, offers);
});

exports.getProductByID = asyncHandler(async (req, res) => {
  const product = await productService.getProductByID(req.params.id);
  successResponse(res, serializeProduct(product, req));
});

exports.getCategoryByID = asyncHandler(async (req, res) => {
  const category = await productService.getCategoryByID(req.params.id);
  successResponse(res, serializeCategory(category, req));
});

exports.createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category_id, restaurant_id, isSpecialOffer, discountPrice } = req.body;

  if (!name || !description || !price || !category_id) {
    return badRequest(res, 'Name, description, price, and category_id are required');
  }

  if (!req.file) return badRequest(res, 'Product image is required');

  const imagePath = await saveUploadedImage(req.file);
  const product = await productService.createProduct({
    name, description, price: parseFloat(price),
    category_id, restaurant_id: restaurant_id || null,
    image: imagePath,
    isSpecialOffer: isSpecialOffer === 'true' || isSpecialOffer === true,
    discountPrice: discountPrice ? parseFloat(discountPrice) : null,
  });

  successResponse(res, serializeProduct(product, req), 'Product created', 201);
});

exports.uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) return badRequest(res, 'Product image is required');

  const imagePath = await saveUploadedImage(req.file);
  const product = await productService.updateProductImage(req.params.id, imagePath);
  successResponse(res, serializeProduct(product, req), 'Product image updated');
});

exports.toggleSpecialOffer = asyncHandler(async (req, res) => {
  const product = await productService.toggleSpecialOffer(req.params.id);
  successResponse(res, serializeProduct(product, req), 'Special offer toggled');
});
