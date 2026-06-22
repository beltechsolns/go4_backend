const { successResponse, badRequest } = require('../utils/response');
const { toPublicUrl, getFilePath } = require('../utils/url');
const fileStorageService = require('../services/fileStorageService');
const profileService = require('../services/profileService');

exports.getProfile = async (req, res) => {
  try {
    const user = await profileService.getProfile(req.user.user_id);

    successResponse(res, {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: toPublicUrl(user.avatar, req),
      role: user.role,
    });
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return badRequest(res, 'Name and phone required');
    }

    await profileService.updateProfile(req.user.user_id, name, phone);
    successResponse(res, {}, 'Profile updated');
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return badRequest(res, 'No file uploaded');
    }

    const fileId = await fileStorageService.saveImage(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname
    );
    const avatarPath = getFilePath(fileId);
    await profileService.updateAvatar(req.user.user_id, avatarPath);

    successResponse(
      res,
      { avatar: toPublicUrl(avatarPath, req) },
      'Avatar updated'
    );
  } catch (error) {
    badRequest(res, error.message);
  }
};
