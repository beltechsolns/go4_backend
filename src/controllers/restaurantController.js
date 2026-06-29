const { successResponse, badRequest, notFound } = require('../utils/response');
const { getProductImage, serializeProduct } = require('../utils/image');
const { toPublicUrl, getFilePath } = require('../utils/url');
const restaurantService = require('../services/restaurantService');
const fileStorageService = require('../services/fileStorageService');
const asyncHandler = require('../utils/asyncHandler');

exports.getRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await restaurantService.getAll();
  const formatted = restaurants.map((r) => ({
    id: r._id,
    name: r.name,
    description: r.description,
    image: toPublicUrl(r.image, req) || getProductImage(null, req),
    address: r.address,
    rating: r.rating,
    reviews_count: r.reviews_count || 0,
  }));
  successResponse(res, { restaurants: formatted, count: formatted.length });
});

exports.getRestaurantByID = asyncHandler(async (req, res) => {
  const restaurant = await restaurantService.getById(req.params.id);
  successResponse(res, {
    id: restaurant._id,
    name: restaurant.name,
    description: restaurant.description,
    image: toPublicUrl(restaurant.image, req) || getProductImage(null, req),
    address: restaurant.address,
    rating: restaurant.rating,
    reviews_count: restaurant.reviews_count || 0,
  });
});

exports.createRestaurant = asyncHandler(async (req, res) => {
  const { name, description, address, rating } = req.body;
  if (!name || !address) {
    return badRequest(res, 'Name and address are required');
  }

  let image = null;
  if (req.file) {
    const fileId = await fileStorageService.saveImage(req.file.buffer, req.file.mimetype, req.file.originalname);
    image = getFilePath(fileId);
  }

  const restaurant = await restaurantService.create({
    name,
    description: description || '',
    image,
    address,
    rating: rating ? parseFloat(rating) : 0,
  });

  successResponse(res, {
    id: restaurant._id,
    name: restaurant.name,
    description: restaurant.description,
    image: toPublicUrl(restaurant.image, req) || getProductImage(null, req),
    address: restaurant.address,
    rating: restaurant.rating,
    reviews_count: restaurant.reviews_count || 0,
  }, 'Restaurant created', 201);
});

exports.getRestaurantProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const result = await restaurantService.getProductsByRestaurant(req.params.id, parseInt(page), parseInt(limit));
  successResponse(res, {
    ...result,
    products: result.products.map((p) => serializeProduct(p, req)),
  });
});
