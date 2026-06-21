const { successResponse, badRequest, notFound } = require('../utils/response');
const notificationService = require('../services/notificationService');

exports.getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await notificationService.getNotifications(
      req.user.user_id,
      parseInt(page),
      parseInt(limit)
    );
    successResponse(res, result);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.markAsRead = async (req, res) => {
  try {
    await notificationService.markAsRead(req.user.user_id, req.params.id);
    successResponse(res, {}, 'Notification marked as read');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};
