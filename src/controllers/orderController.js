const { successResponse, badRequest, notFound } = require('../utils/response');
const { serializeOrder } = require('../utils/image');
const orderService = require('../services/orderService');
const cartService = require('../services/cartService');
const productService = require('../services/productService');
const asyncHandler = require('../utils/asyncHandler');

exports.createOrder = asyncHandler(async (req, res) => {
  const { delivery_address, pickup_address, notes, product_id, quantity } = req.body;

  if (!delivery_address) return badRequest(res, 'Delivery address required');

  let items = [];
  let totalPrice = 0;

  if (product_id && quantity) {
    const product = await productService.getProductByID(product_id);
    totalPrice = product.price * quantity;
    items.push({ product_id: product._id, quantity, price: product.price });
  } else {
    const cartItems = await cartService.getCart(req.user.user_id);
    if (cartItems.length === 0) return badRequest(res, 'Cart is empty');

    for (const cartItem of cartItems) {
      const product = await productService.getProductByID(cartItem.product_id.toString());
      totalPrice += product.price * cartItem.quantity;
      items.push({ product_id: cartItem.product_id, quantity: cartItem.quantity, price: product.price });
    }
  }

  const order = await orderService.createOrder(req.user.user_id, items, totalPrice, delivery_address, notes, pickup_address);
  successResponse(res, serializeOrder(order, req), 'Order created', 201);
});

exports.getOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const result = await orderService.getOrders(req.user.user_id, parseInt(page), parseInt(limit), status);
  successResponse(res, {
    ...result,
    orders: result.orders.map((o) => serializeOrder(o, req)),
  });
});

exports.getOrderByID = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderByID(req.params.id, req.user.user_id);
  successResponse(res, serializeOrder(order, req));
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, rider_id } = req.body;
  if (!status) return badRequest(res, 'Status required');

  await orderService.updateOrderStatus(req.params.id, status, rider_id);
  successResponse(res, {}, 'Order status updated');
});

exports.confirmDelivery = asyncHandler(async (req, res) => {
  await orderService.confirmDelivery(req.params.id, req.user.user_id);
  successResponse(res, {}, 'Delivery confirmed');
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  await orderService.cancelOrder(req.params.id, req.user.user_id);
  successResponse(res, {}, 'Order cancelled');
});

exports.getPendingOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await orderService.getPendingOrders(parseInt(page), parseInt(limit));
  successResponse(res, {
    ...result,
    orders: result.orders.map((o) => serializeOrder(o, req)),
  });
});

exports.getDeliveredOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await orderService.getDeliveredOrders(req.user.user_id, parseInt(page), parseInt(limit));
  successResponse(res, {
    ...result,
    orders: result.orders.map((o) => serializeOrder(o, req)),
  });
});
