const { successResponse, badRequest, notFound } = require('../utils/response');
const orderService = require('../services/orderService');
const cartService = require('../services/cartService');
const productService = require('../services/productService');

exports.createOrder = async (req, res) => {
  try {
    const {
      delivery_address,
      pickup_address,
      notes,
      product_id,
      quantity,
    } = req.body;

    if (!delivery_address) {
      return badRequest(res, 'Delivery address required');
    }

    let items = [];
    let totalPrice = 0;

    if (product_id && quantity) {
      const product = await productService.getProductByID(product_id);
      const itemTotal = product.price * quantity;
      totalPrice = itemTotal;
      items.push({
        product_id: product._id,
        quantity,
        price: product.price,
      });
    } else {
      const cartItems = await cartService.getCart(req.user.user_id);
      if (cartItems.length === 0) {
        return badRequest(res, 'Cart is empty');
      }

      for (const cartItem of cartItems) {
        const product = await productService.getProductByID(
          cartItem.product_id.toString()
        );
        const itemTotal = product.price * cartItem.quantity;
        totalPrice += itemTotal;

        items.push({
          product_id: cartItem.product_id,
          quantity: cartItem.quantity,
          price: product.price,
        });
      }
    }

    const order = await orderService.createOrder(
      req.user.user_id,
      items,
      totalPrice,
      delivery_address,
      notes,
      pickup_address
    );

    successResponse(res, { ...order, id: order._id }, 'Order created', 201);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const result = await orderService.getOrders(
      req.user.user_id,
      parseInt(page),
      parseInt(limit),
      status
    );

    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getOrderByID = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await orderService.getOrderByID(id, req.user.user_id);
    successResponse(res, order);
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rider_id } = req.body;

    if (!status) {
      return badRequest(res, 'Status required');
    }

    await orderService.updateOrderStatus(id, status, rider_id);
    successResponse(res, {}, 'Order status updated');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    await orderService.cancelOrder(id, req.user.user_id);
    successResponse(res, {}, 'Order cancelled');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.getPendingOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await orderService.getPendingOrders(
      parseInt(page),
      parseInt(limit)
    );

    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getDeliveredOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await orderService.getDeliveredOrders(
      req.user.user_id,
      parseInt(page),
      parseInt(limit)
    );

    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};
