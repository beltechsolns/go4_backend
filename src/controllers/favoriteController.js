const { successResponse, badRequest, notFound, conflict } = require('../utils/response');
const { formatFavorite } = require('../utils/url');
const favoriteService = require('../services/favoriteService');

exports.getFavorites = async (req, res) => {
  try {
    const favorites = await favoriteService.getFavorites(req.user.user_id);
    successResponse(res, favorites.map((favorite) => formatFavorite(favorite, req)));
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.addFavorite = async (req, res) => {
  try {
    const { product_id } = req.body;

    if (!product_id) {
      return badRequest(res, 'Product ID required');
    }

    const favorite = await favoriteService.addFavorite(
      req.user.user_id,
      product_id
    );

    successResponse(res, favorite, 'Added to favorites', 201);
  } catch (error) {
    if (error.message.includes('Already added')) {
      return conflict(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.addFavoriteByProductId = async (req, res) => {
  try {
    const { product_id } = req.params;

    const favorite = await favoriteService.addFavorite(
      req.user.user_id,
      product_id
    );

    successResponse(res, favorite, 'Added to favorites', 201);
  } catch (error) {
    if (error.message.includes('Already added')) {
      return conflict(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const { id } = req.params;

    try {
      await favoriteService.removeFavorite(req.user.user_id, id);
    } catch {
      await favoriteService.removeFavoriteByProductId(req.user.user_id, id);
    }

    successResponse(res, {}, 'Removed from favorites');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};
