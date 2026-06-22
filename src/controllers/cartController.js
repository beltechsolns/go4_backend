const { successResponse, badRequest, notFound } = require('../utils/response');
const { formatCartItem } = require('../utils/url');
const cartService = require('../services/cartService');

exports.getCart = async (req, res) => {
  try {
    const cart = await cartService.getCart(req.user.user_id);
    successResponse(res, cart.map((item) => formatCartItem(item, req)));
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity) {
      return badRequest(res, 'Product ID and quantity required');
    }

    const cartItem = await cartService.addToCart(
      req.user.user_id,
      product_id,
      quantity
    );

    successResponse(res, { ...cartItem, id: cartItem._id }, 'Item added to cart', 201);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity) {
      return badRequest(res, 'Quantity required');
    }

    await cartService.updateCartItem(req.user.user_id, id, quantity);
    successResponse(res, {}, 'Cart item updated');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.removeCartItem = async (req, res) => {
  try {
    const { id } = req.params;

    await cartService.removeCartItem(req.user.user_id, id);
    successResponse(res, {}, 'Item removed from cart');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.clearCart = async (req, res) => {
  try {
    await cartService.clearCart(req.user.user_id);
    successResponse(res, {}, 'Cart cleared');
  } catch (error) {
    badRequest(res, error.message);
  }
};
