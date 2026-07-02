const { successResponse, badRequest, notFound } = require('../utils/response');
const { serializeCartItem } = require('../utils/image');
const cartService = require('../services/cartService');
const asyncHandler = require('../utils/asyncHandler');

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.user_id);
  successResponse(res, cart.map((item) => serializeCartItem(item, req)));
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { product_id, quantity } = req.body;
  if (!product_id || !quantity) return badRequest(res, 'Product ID and quantity required');

  const cartItem = await cartService.addToCart(req.user.user_id, product_id, quantity);
  successResponse(res, { ...cartItem, id: cartItem._id }, 'Item added to cart', 201);
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  if (!quantity) return badRequest(res, 'Quantity required');

  await cartService.updateCartItem(req.user.user_id, req.params.id, quantity);
  successResponse(res, {}, 'Cart item updated');
});

exports.removeCartItem = asyncHandler(async (req, res) => {
  await cartService.removeCartItem(req.user.user_id, req.params.id);
  const updatedCart = await cartService.getCart(req.user.user_id);
  successResponse(res, updatedCart.map((item) => serializeCartItem(item, req)), 'Item removed from cart');
});

exports.clearCart = asyncHandler(async (req, res) => {
  await cartService.clearCart(req.user.user_id);
  successResponse(res, {}, 'Cart cleared');
});
