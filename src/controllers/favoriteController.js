const { successResponse, badRequest, conflict } = require('../utils/response');
const { serializeFavorite } = require('../utils/image');
const favoriteService = require('../services/favoriteService');
const asyncHandler = require('../utils/asyncHandler');

exports.getFavorites = asyncHandler(async (req, res) => {
  const favorites = await favoriteService.getFavorites(req.user.user_id);
  successResponse(res, favorites.map((f) => serializeFavorite(f, req)));
});

exports.addFavorite = asyncHandler(async (req, res) => {
  const { product_id } = req.body;
  if (!product_id) return badRequest(res, 'Product ID required');

  const favorite = await favoriteService.addFavorite(req.user.user_id, product_id);
  successResponse(res, favorite, 'Added to favorites', 201);
});

exports.addFavoriteByProductId = asyncHandler(async (req, res) => {
  const favorite = await favoriteService.addFavorite(req.user.user_id, req.params.product_id);
  successResponse(res, favorite, 'Added to favorites', 201);
});

exports.removeFavorite = asyncHandler(async (req, res) => {
  try {
    await favoriteService.removeFavorite(req.user.user_id, req.params.id);
  } catch {
    await favoriteService.removeFavoriteByProductId(req.user.user_id, req.params.id);
  }
  successResponse(res, {}, 'Removed from favorites');
});
