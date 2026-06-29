const { successResponse, badRequest, notFound } = require('../utils/response');
const { getProductImage, serializeProduct } = require('../utils/image');
const { toPublicUrl } = require('../utils/url');
const restaurantService = require('../services/restaurantService');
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

exports.getRestaurantProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const result = await restaurantService.getProductsByRestaurant(req.params.id, parseInt(page), parseInt(limit));
  successResponse(res, {
    ...result,
    products: result.products.map((p) => serializeProduct(p, req)),
  });
});
