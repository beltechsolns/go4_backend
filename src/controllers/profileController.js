const { successResponse, badRequest } = require('../utils/response');
const { serializeUser } = require('../utils/image');
const { toPublicUrl, getFilePath } = require('../utils/url');
const fileStorageService = require('../services/fileStorageService');
const profileService = require('../services/profileService');
const asyncHandler = require('../utils/asyncHandler');

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await profileService.getProfile(req.user.user_id);
  successResponse(res, serializeUser(user, req));
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (!name || !phone) return badRequest(res, 'Name and phone required');

  await profileService.updateProfile(req.user.user_id, name, phone);
  successResponse(res, {}, 'Profile updated');
});

exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) return badRequest(res, 'No file uploaded');

  const fileId = await fileStorageService.saveImage(req.file.buffer, req.file.mimetype, req.file.originalname);
  const avatarPath = getFilePath(fileId);
  await profileService.updateAvatar(req.user.user_id, avatarPath);

  successResponse(res, { avatar: toPublicUrl(avatarPath, req) }, 'Avatar updated');
});
