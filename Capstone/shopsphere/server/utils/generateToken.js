const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for the given user and attaches it as an HTTP-only cookie.
 * Also returns the token so API clients (or mobile/SPA) can inspect or use Bearer auth if needed.
 */
const generateTokenAndSetCookie = (res, user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('shopsphere_token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return token;
};

module.exports = generateTokenAndSetCookie;
