const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Protects private routes by verifying the JWT from HTTP-only cookie or Authorization header.
 */
const protect = async (req, _res, next) => {
  try {
    let token = req.cookies?.shopsphere_token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please log in.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new ApiError(401, 'User account no longer exists.'));
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Your session has expired. Please log in again.'));
    }
    return next(new ApiError(401, 'Invalid authentication token.'));
  }
};

/**
 * Role-based authorization middleware.
 * Example: authorize('admin') ensures only Admin users can access the endpoint.
 */
const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'Access denied. You do not have permission to perform this action.')
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
