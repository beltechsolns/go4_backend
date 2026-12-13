const { successResponse, badRequest, notFound } = require('../utils/response');
const { serializeOrder } = require('../utils/image');
const riderService = require('../services/riderService');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboard = asyncHandler(async (req, res) => {
  const dashboard = await riderService.getDashboard(req.user.user_id);
  successResponse(res, dashboard);
});

exports.getAvailableOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await riderService.getAvailableOrders(parseInt(page), parseInt(limit));
  successResponse(res, result);
});

exports.getActiveOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await riderService.getActiveOrders(req.user.user_id, parseInt(page), parseInt(limit));
  successResponse(res, result);
});

exports.getCompletedOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await riderService.getCompletedOrders(req.user.user_id, parseInt(page), parseInt(limit));
  successResponse(res, result);
});

exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await riderService.getOrderById(req.params.id);
  successResponse(res, serializeOrder(order, req));
});

exports.getEarnings = asyncHandler(async (req, res) => {
  const earnings = await riderService.getEarnings(req.user.user_id);
  successResponse(res, earnings);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { is_online } = req.body;
  if (is_online == null) return badRequest(res, 'is_online is required');

  const status = await riderService.updateStatus(req.user.user_id, is_online);
  successResponse(res, status, is_online ? 'Rider is now online' : 'Rider is now offline');
});

exports.acceptOrder = asyncHandler(async (req, res) => {
  const result = await riderService.acceptOrder(req.params.id, req.user.user_id);
  successResponse(res, result, result.message);
});

exports.startDelivery = asyncHandler(async (req, res) => {
  const result = await riderService.startDelivery(req.params.id, req.user.user_id);
  successResponse(res, result, result.message);
});

exports.arriveOrder = asyncHandler(async (req, res) => {
  const result = await riderService.arriveOrder(req.params.id, req.user.user_id);
  successResponse(res, result, result.message);
});

exports.completeDelivery = asyncHandler(async (req, res) => {
  const result = await riderService.completeDelivery(req.params.id, req.user.user_id);
  successResponse(res, result, result.message);
});

exports.updateLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.body;
  if (latitude == null || longitude == null) return badRequest(res, 'Latitude and longitude required');

  const location = await riderService.updateRiderLocation(req.user.user_id, latitude, longitude);
  successResponse(res, location, 'Rider location updated');
});
