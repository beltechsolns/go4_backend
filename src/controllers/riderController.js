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

exports.getActiveOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await riderService.getActiveOrders(
      req.user.user_id,
      parseInt(page),
      parseInt(limit)
    );
    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getCompletedOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await riderService.getCompletedOrders(
      req.user.user_id,
      parseInt(page),
      parseInt(limit)
    );
    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await riderService.getOrderById(req.params.id, req.user.user_id);
    successResponse(res, order);
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.getEarnings = async (req, res) => {
  try {
    const earnings = await riderService.getEarnings(req.user.user_id);
    successResponse(res, earnings);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { is_online } = req.body;

    if (is_online == null) {
      return badRequest(res, 'is_online is required');
    }

    const status = await riderService.updateStatus(req.user.user_id, is_online);
    successResponse(res, status, is_online ? 'Rider is now online' : 'Rider is now offline');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.acceptOrder = async (req, res) => {
  try {
    const result = await riderService.acceptOrder(req.params.id, req.user.user_id);
    successResponse(res, result, result.message);
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.startDelivery = async (req, res) => {
  try {
    const result = await riderService.startDelivery(req.params.id, req.user.user_id);
    successResponse(res, result, result.message);
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.completeDelivery = async (req, res) => {
  try {
    const result = await riderService.completeDelivery(req.params.id, req.user.user_id);
    successResponse(res, result, result.message);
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
