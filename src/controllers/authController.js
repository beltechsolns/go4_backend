const { generateToken } = require('../utils/jwt');
const { successResponse, badRequest, unauthorized, conflict } = require('../utils/response');
const { serializeUser } = require('../utils/image');
const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (!name || !email || !phone || !password) {
    return badRequest(res, 'Missing required fields');
  }

  const user = await authService.register(name, email, phone, password, role);
  const token = generateToken(user._id.toString(), user.email, user.role);

  successResponse(res, {
    user: serializeUser(user, req),
    token,
  }, 'User registered successfully', 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return badRequest(res, 'Email and password required');
  }

  const user = await authService.login(email, password);
  const token = generateToken(user._id.toString(), user.email, user.role);

  successResponse(res, {
    user: serializeUser(user, req),
    token,
  });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await authService.getUserByID(req.user.user_id);
  successResponse(res, serializeUser(user, req));
});

exports.refreshToken = asyncHandler(async (req, res) => {
  const user = await authService.getUserByID(req.user.user_id);
  const token = generateToken(user._id.toString(), user.email, user.role);
  successResponse(res, { token }, 'Token refreshed');
});

exports.logout = (req, res) => {
  successResponse(res, {}, 'Logged out successfully');
};

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return badRequest(res, 'Email required');
  try {
    await authService.forgotPassword(email);
  } catch (err) {
    console.error('[ForgotPassword] Email send failed:', err.message);
    return successResponse(res, {}, 'If the email exists, a reset link has been sent');
  }
  successResponse(res, {}, 'If the email exists, a reset link has been sent');
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    return badRequest(res, 'Token and new password required');
  }
  if (password.length < 6) {
    return badRequest(res, 'Password must be at least 6 characters');
  }
  await authService.resetPassword(token, password);
  successResponse(res, {}, 'Password has been reset successfully');
});
