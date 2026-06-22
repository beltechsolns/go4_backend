const { generateToken, refreshToken } = require('../utils/jwt');
const { successResponse, badRequest, unauthorized, conflict } = require('../utils/response');
const { toPublicUrl } = require('../utils/url');
const authService = require('../services/authService');

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !phone || !password) {
      return badRequest(res, 'Missing required fields');
    }

    const user = await authService.register(name, email, phone, password, role);
    const token = generateToken(user._id.toString(), user.email, user.role);

    successResponse(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
        token,
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    if (error.message.includes('already registered')) {
      return conflict(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return badRequest(res, 'Email and password required');
    }

    const user = await authService.login(email, password);
    const token = generateToken(user._id.toString(), user.email, user.role);

    successResponse(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    unauthorized(res, error.message);
  }
};

exports.me = async (req, res) => {
  try {
    const user = await authService.getUserByID(req.user.user_id);

    successResponse(res, {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: toPublicUrl(user.avatar, req),
    });
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const user = await authService.getUserByID(req.user.user_id);
    const token = generateToken(user._id.toString(), user.email, user.role);

    successResponse(res, { token }, 'Token refreshed');
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.logout = (req, res) => {
  // In JWT, logout is handled client-side by deleting the token
  successResponse(res, {}, 'Logged out successfully');
};
