const { validateToken } = require('../utils/jwt');
const { unauthorized } = require('../utils/response');

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return unauthorized(res, 'No token provided');
  }

  const decoded = validateToken(token);
  if (!decoded) {
    return unauthorized(res, 'Invalid token');
  }

  req.user = decoded;
  next();
};

const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorized(res, 'Unauthorized');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden - Insufficient permissions',
      });
    }

    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
