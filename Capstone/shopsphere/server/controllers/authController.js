
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const generateTokenAndSetCookie = require('../utils/generateToken');

/**
 * REGISTER CUSTOMER
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return next(
        new ApiError(409, 'An account with this email already exists.')
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone ? phone.trim() : '',
      role: 'customer',
    });

    const token = generateTokenAndSetCookie(res, user);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * LOGIN CUSTOMER OR ADMIN
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return next(
        new ApiError(400, 'Please provide a valid email and password.')
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+passwordHash');

    if (!user) {
      console.log('LOGIN DEBUG: User not found.');
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    // Diagnostic checks (temporary)
    const enteredPasswordMatchesEnv =
      user.role === 'admin' &&
      password === (process.env.DEMO_ADMIN_PASSWORD || '');

    const envPasswordMatchesHash =
      user.role === 'admin'
        ? await bcrypt.compare(
            process.env.DEMO_ADMIN_PASSWORD || '',
            user.passwordHash
          )
        : 'Not applicable';

    // Actual password verification
    const isMatch = await bcrypt.compare(
      password,
      user.passwordHash
    );

    console.log('========== SHOPSPHERE LOGIN DEBUG ==========');
    console.log('Email received:', normalizedEmail);
    console.log('User found:', true);
    console.log('Account role:', user.role);
    console.log('Password hash exists:', !!user.passwordHash);
    console.log(
      'Entered password matches .env:',
      enteredPasswordMatchesEnv
    );
    console.log(
      '.env password matches MongoDB hash:',
      envPasswordMatchesHash
    );
    console.log('Password comparison:', isMatch);
    console.log('============================================');

    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const token = generateTokenAndSetCookie(res, user);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * LOGOUT
 */
const logout = (_req, res) => {
  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('shopsphere_token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    expires: new Date(0),
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

/**
 * GET CURRENT USER
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * UPDATE PROFILE
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, profileImage } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (profileImage !== undefined) {
      user.profileImage = profileImage.trim();
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * CHANGE PASSWORD
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id)
      .select('+passwordHash');

    if (!user) {
      return next(new ApiError(404, 'User not found.'));
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!isMatch) {
      return next(
        new ApiError(400, 'Current password is incorrect.')
      );
    }

    const salt = await bcrypt.genSalt(10);

    user.passwordHash = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
};
