const jwt = require('jsonwebtoken');

const generateToken = (userId, email, role) => {
  const token = jwt.sign(
    {
      user_id: userId,
      email,
      role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  return token;
};

const validateToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
};

const refreshToken = (userId, email, role) => {
  return generateToken(userId, email, role);
};

module.exports = { generateToken, validateToken, refreshToken };
