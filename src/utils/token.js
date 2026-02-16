const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    jwtSecret,
    { expiresIn: '7d' }
  );
}

module.exports = { signToken };
