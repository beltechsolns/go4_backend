const { successResponse, badRequest, notFound } = require('../utils/response');
const notificationService = require('../services/notificationService');
const asyncHandler = require('../utils/asyncHandler');

exports.getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const result = await notificationService.getNotifications(req.user.user_id, parseInt(page), parseInt(limit));
  successResponse(res, result);
});

exports.markAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAsRead(req.user.user_id, req.params.id);
  successResponse(res, {}, 'Notification marked as read');
});
