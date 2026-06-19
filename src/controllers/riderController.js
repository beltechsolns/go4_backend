const { successResponse, badRequest, notFound } = require('../utils/response');
const riderService = require('../services/riderService');

exports.getDashboard = async (req, res) => {
  try {
    const dashboard = await riderService.getDashboard(req.user.user_id);
    successResponse(res, dashboard);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getAvailableOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await riderService.getAvailableOrders(
      parseInt(page),
      parseInt(limit)
    );
    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.acceptOrder = async (req, res) => {
  try {
    const order = await riderService.acceptOrder(req.params.id, req.user.user_id);
    successResponse(res, order, 'Order accepted');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.startDelivery = async (req, res) => {
  try {
    const order = await riderService.startDelivery(req.params.id, req.user.user_id);
    successResponse(res, order, 'Delivery started');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.completeDelivery = async (req, res) => {
  try {
    const order = await riderService.completeDelivery(req.params.id, req.user.user_id);
    successResponse(res, order, 'Delivery completed');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (latitude == null || longitude == null) {
      return badRequest(res, 'Latitude and longitude required');
    }

    const location = await riderService.updateRiderLocation(
      req.user.user_id,
      latitude,
      longitude
    );
    successResponse(res, location, 'Rider location updated');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};
