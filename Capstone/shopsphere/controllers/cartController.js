const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { calculateCartTotals } = require('../utils/pricing');

/**
 * Helper to fetch and format a user's cart with populated products and server-calculated totals.
 */
const buildCartResponse = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }

  // Filter out items whose products were deleted or deactivated
  const validItems = cart.items.filter((item) => item.productId && item.productId.status === 'active');
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((i) => ({
      _id: i._id,
      productId: i.productId._id,
      quantity: i.quantity,
      selectedVariant: i.selectedVariant,
    }));
    await cart.save();
  }

  const itemsForPricing = validItems.map((item) => ({
    product: item.productId,
    quantity: item.quantity,
  }));

  const totals = calculateCartTotals(itemsForPricing);

  const formattedItems = validItems.map((item) => {
    const p = item.productId;
    const discountedPrice = Math.round(p.price * (1 - (p.discount || 0) / 100) * 100) / 100;
    return {
      _id: item._id,
      product: {
        _id: p._id,
        name: p.name,
        brand: p.brand,
        price: p.price,
        discount: p.discount,
        discountedPrice,
        images: p.images,
        stock: p.stock,
        categoryId: p.categoryId,
      },
      quantity: item.quantity,
      selectedVariant: item.selectedVariant || { size: '', color: '' },
      lineTotal: Math.round(discountedPrice * item.quantity * 100) / 100,
    };
  });

  return {
    items: formattedItems,
    itemCount: formattedItems.reduce((sum, i) => sum + i.quantity, 0),
    totals,
  };
};

/**
 * @desc    Get current user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = async (req, res, next) => {
  try {
    const cartData = await buildCartResponse(req.user._id);
    res.status(200).json({
      success: true,
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add product to cart (merges duplicate product+variant)
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, selectedVariant = {} } = req.body;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const size = (selectedVariant.size || '').trim();
    const color = (selectedVariant.color || '').trim();

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return next(new ApiError(404, 'Product not found or unavailable.'));
    }

    if (product.stock <= 0) {
      return next(new ApiError(400, 'This product is currently out of stock.'));
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) =>
        item.productId.toString() === productId &&
        (item.selectedVariant?.size || '') === size &&
        (item.selectedVariant?.color || '') === color
    );

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + qty;
      if (newQty > product.stock) {
        return next(
          new ApiError(
            400,
            `Only ${product.stock} unit(s) available in stock. You already have ${cart.items[existingIndex].quantity} in your cart.`
          )
        );
      }
      cart.items[existingIndex].quantity = newQty;
    } else {
      if (qty > product.stock) {
        return next(new ApiError(400, `Only ${product.stock} unit(s) available in stock.`));
      }
      cart.items.push({
        productId,
        quantity: qty,
        selectedVariant: { size, color },
      });
    }

    await cart.save();
    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Product added to cart.',
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/:itemId
 * @access  Private
 */
const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const qty = parseInt(req.body.quantity, 10);

    if (!qty || qty < 1) {
      return next(new ApiError(400, 'Quantity must be at least 1.'));
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return next(new ApiError(404, 'Cart not found.'));
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return next(new ApiError(404, 'Cart item not found.'));
    }

    const product = await Product.findById(item.productId);
    if (!product || product.status !== 'active') {
      return next(new ApiError(404, 'Product is no longer available.'));
    }

    if (qty > product.stock) {
      return next(new ApiError(400, `Only ${product.stock} unit(s) available in stock.`));
    }

    item.quantity = qty;
    await cart.save();

    const cartData = await buildCartResponse(req.user._id);
    res.status(200).json({
      success: true,
      message: 'Cart updated.',
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove an item from cart
 * @route   DELETE /api/cart/:itemId
 * @access  Private
 */
const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return next(new ApiError(404, 'Cart not found.'));
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return next(new ApiError(404, 'Cart item not found.'));
    }

    item.deleteOne();
    await cart.save();

    const cartData = await buildCartResponse(req.user._id);
    res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clear all items in cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] }, { upsert: true });
    const cartData = await buildCartResponse(req.user._id);
    res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      ...cartData,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
