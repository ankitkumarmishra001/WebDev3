const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get current user's wishlist
 * @route   GET /api/wishlist
 * @access  Private
 */
const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate({
      path: 'productIds',
      match: { status: 'active' },
      populate: { path: 'categoryId', select: 'name slug' },
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, productIds: [] });
    }

    const products = (wishlist.productIds || []).filter(Boolean);

    res.status(200).json({
      success: true,
      products,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add product to wishlist
 * @route   POST /api/wishlist
 * @access  Private
 */
const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return next(new ApiError(404, 'Product not found.'));
    }

    let wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.user._id, productIds: [] });
    }

    const exists = wishlist.productIds.some((id) => id.toString() === productId);
    if (!exists) {
      wishlist.productIds.push(productId);
      await wishlist.save();
    }

    const populated = await Wishlist.findOne({ userId: req.user._id }).populate({
      path: 'productIds',
      match: { status: 'active' },
      populate: { path: 'categoryId', select: 'name slug' },
    });

    const products = (populated?.productIds || []).filter(Boolean);

    res.status(200).json({
      success: true,
      message: exists ? 'Product is already in your wishlist.' : 'Added to wishlist.',
      products,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove product from wishlist
 * @route   DELETE /api/wishlist/:productId
 * @access  Private
 */
const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      return res.status(200).json({ success: true, products: [], count: 0 });
    }

    wishlist.productIds = wishlist.productIds.filter((id) => id.toString() !== productId);
    await wishlist.save();

    const populated = await Wishlist.findOne({ userId: req.user._id }).populate({
      path: 'productIds',
      match: { status: 'active' },
      populate: { path: 'categoryId', select: 'name slug' },
    });

    const products = (populated?.productIds || []).filter(Boolean);

    res.status(200).json({
      success: true,
      message: 'Removed from wishlist.',
      products,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
