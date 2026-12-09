const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Address = require('../models/Address');
const ApiError = require('../utils/ApiError');
const { calculateCartTotals, round2 } = require('../utils/pricing');

const generateOrderReference = () => {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SS-${ts}-${rand}`;
};

const generateTransactionRef = (method) => {
  const prefix = method === 'MockUPI' ? 'UPI' : method === 'MockCard' ? 'CARD' : 'COD';
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TXN-${prefix}-${Date.now().toString().slice(-5)}-${rand}`;
};

/**
 * Resolves and validates the delivery address from either addressId or inline address payload.
 */
const resolveAddressSnapshot = async (userId, addressId, inlineAddress) => {
  if (addressId) {
    const addr = await Address.findOne({ _id: addressId, userId });
    if (!addr) {
      throw new ApiError(404, 'Selected delivery address was not found.');
    }
    return {
      fullName: addr.fullName,
      mobile: addr.mobile,
      houseDetails: addr.houseDetails,
      street: addr.street,
      locality: addr.locality,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
    };
  }

  if (inlineAddress && typeof inlineAddress === 'object') {
    const required = [
      'fullName',
      'mobile',
      'houseDetails',
      'street',
      'locality',
      'city',
      'state',
      'postalCode',
      'country',
    ];
    for (const field of required) {
      if (!inlineAddress[field] || !String(inlineAddress[field]).trim()) {
        throw new ApiError(400, `Address field "${field}" is required.`);
      }
    }
    return {
      fullName: String(inlineAddress.fullName).trim(),
      mobile: String(inlineAddress.mobile).trim(),
      houseDetails: String(inlineAddress.houseDetails).trim(),
      street: String(inlineAddress.street).trim(),
      locality: String(inlineAddress.locality).trim(),
      city: String(inlineAddress.city).trim(),
      state: String(inlineAddress.state).trim(),
      postalCode: String(inlineAddress.postalCode).trim(),
      country: String(inlineAddress.country).trim(),
    };
  }

  throw new ApiError(400, 'Please select or provide a valid delivery address.');
};

/**
 * Executes order creation & stock deduction inside a MongoDB transaction when supported
 * (e.g. MongoDB Atlas replica set), falling back safely to atomic conditional updates
 * with rollback on standalone MongoDB instances.
 */
const executeOrderWithStockUpdate = async ({
  userId,
  orderItemsInput,
  addressSnapshot,
  paymentMethod,
  paymentStatus,
  paymentTransactionRef,
  clearCartAfter,
}) => {
  const buildOrderPayload = async (session = null) => {
    const itemsWithProducts = [];
    const itemsSnapshot = [];

    for (const entry of orderItemsInput) {
      const productQuery = Product.findById(entry.productId);
      if (session) productQuery.session(session);
      const product = await productQuery;

      if (!product || product.status !== 'active') {
        throw new ApiError(404, 'One or more products in your order are no longer available.');
      }

      const qty = Number(entry.quantity) || 0;
      if (qty < 1) {
        throw new ApiError(400, 'Invalid item quantity.');
      }

      if (product.stock < qty) {
        throw new ApiError(
          400,
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${qty}.`
        );
      }

      // Atomic conditional stock decrement
      const updated = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $gte: qty } },
        { $inc: { stock: -qty, soldCount: qty } },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!updated) {
        throw new ApiError(400, `Insufficient stock for "${product.name}".`);
      }

      const discountedUnitPrice = round2(product.price * (1 - (product.discount || 0) / 100));
      itemsWithProducts.push({ product, quantity: qty });
      itemsSnapshot.push({
        productId: product._id,
        name: product.name,
        brand: product.brand,
        image: product.images[0] || '',
        unitPrice: product.price,
        discount: product.discount || 0,
        discountedUnitPrice,
        quantity: qty,
        lineTotal: round2(discountedUnitPrice * qty),
        selectedVariant: entry.selectedVariant || { size: '', color: '' },
      });
    }

    const totals = calculateCartTotals(itemsWithProducts);
    const initialStatus = paymentMethod === 'COD' ? 'Placed' : 'Confirmed';

    const orderDoc = {
      userId,
      orderReference: generateOrderReference(),
      addressSnapshot,
      itemsSnapshot,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      paymentMethod,
      paymentStatus,
      paymentTransactionRef,
      orderStatus: initialStatus,
      statusHistory: [
        {
          status: initialStatus,
          note:
            paymentMethod === 'COD'
              ? 'Order placed with Cash on Delivery.'
              : `Order confirmed via ${paymentMethod} (Demo Ref: ${paymentTransactionRef}).`,
        },
      ],
    };

    const createdOrders = await Order.create([orderDoc], session ? { session } : {});
    if (clearCartAfter) {
      await Cart.findOneAndUpdate(
        { userId },
        { items: [] },
        session ? { session } : {}
      );
    }

    return createdOrders[0];
  };

  // Attempt MongoDB transaction first
  const session = await mongoose.startSession();
  try {
    let createdOrder = null;
    await session.withTransaction(async () => {
      createdOrder = await buildOrderPayload(session);
    });
    return createdOrder;
  } catch (err) {
    const isStandaloneError =
      err?.code === 20 ||
      /Transaction numbers are only allowed on a replica set/i.test(err?.message || '');

    if (!isStandaloneError) {
      throw err;
    }

    // Fallback for standalone local MongoDB: atomic stock updates with manual rollback on error
    const decremented = [];
    try {
      const itemsWithProducts = [];
      const itemsSnapshot = [];

      for (const entry of orderItemsInput) {
        const product = await Product.findById(entry.productId);
        if (!product || product.status !== 'active') {
          throw new ApiError(404, 'One or more products in your order are no longer available.');
        }

        const qty = Number(entry.quantity) || 0;
        if (qty < 1) {
          throw new ApiError(400, 'Invalid item quantity.');
        }

        const updated = await Product.findOneAndUpdate(
          { _id: product._id, stock: { $gte: qty } },
          { $inc: { stock: -qty, soldCount: qty } },
          { new: true }
        );

        if (!updated) {
          throw new ApiError(
            400,
            `Insufficient stock for "${product.name}". Available: ${product.stock}.`
          );
        }

        decremented.push({ productId: product._id, qty });

        const discountedUnitPrice = round2(product.price * (1 - (product.discount || 0) / 100));
        itemsWithProducts.push({ product, quantity: qty });
        itemsSnapshot.push({
          productId: product._id,
          name: product.name,
          brand: product.brand,
          image: product.images[0] || '',
          unitPrice: product.price,
          discount: product.discount || 0,
          discountedUnitPrice,
          quantity: qty,
          lineTotal: round2(discountedUnitPrice * qty),
          selectedVariant: entry.selectedVariant || { size: '', color: '' },
        });
      }

      const totals = calculateCartTotals(itemsWithProducts);
      const initialStatus = paymentMethod === 'COD' ? 'Placed' : 'Confirmed';

      const order = await Order.create({
        userId,
        orderReference: generateOrderReference(),
        addressSnapshot,
        itemsSnapshot,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        total: totals.total,
        paymentMethod,
        paymentStatus,
        paymentTransactionRef,
        orderStatus: initialStatus,
        statusHistory: [
          {
            status: initialStatus,
            note:
              paymentMethod === 'COD'
                ? 'Order placed with Cash on Delivery.'
                : `Order confirmed via ${paymentMethod} (Demo Ref: ${paymentTransactionRef}).`,
          },
        ],
      });

      if (clearCartAfter) {
        await Cart.findOneAndUpdate({ userId }, { items: [] });
      }

      return order;
    } catch (fallbackErr) {
      // Rollback any decremented stock
      for (const d of decremented) {
        await Product.findByIdAndUpdate(d.productId, {
          $inc: { stock: d.qty, soldCount: -d.qty },
        });
      }
      throw fallbackErr;
    }
  } finally {
    await session.endSession();
  }
};

/**
 * @desc    Create a new order (with server-side price/stock validation & mock payment)
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res, next) => {
  try {
    const {
      addressId,
      address,
      paymentMethod = 'COD',
      simulateOutcome = 'success',
      buyNowItem = null,
    } = req.body;

    if (!['COD', 'MockUPI', 'MockCard'].includes(paymentMethod)) {
      return next(new ApiError(400, 'Invalid payment method selected.'));
    }

    // 1. Validate address
    const addressSnapshot = await resolveAddressSnapshot(req.user._id, addressId, address);

    // 2. Determine items (Buy Now single item or persisted MongoDB Cart)
    let orderItemsInput = [];
    let clearCartAfter = false;

    if (buyNowItem && buyNowItem.productId) {
      orderItemsInput = [
        {
          productId: buyNowItem.productId,
          quantity: buyNowItem.quantity || 1,
          selectedVariant: buyNowItem.selectedVariant || { size: '', color: '' },
        },
      ];
    } else {
      const cart = await Cart.findOne({ userId: req.user._id });
      if (!cart || cart.items.length === 0) {
        return next(new ApiError(400, 'Your shopping cart is empty.'));
      }
      orderItemsInput = cart.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        selectedVariant: item.selectedVariant,
      }));
      clearCartAfter = true;
    }

    // 3. Handle Mock Payment simulation
    const paymentTransactionRef = generateTransactionRef(paymentMethod);
    if (paymentMethod !== 'COD' && simulateOutcome === 'failure') {
      return res.status(402).json({
        success: false,
        paymentStatus: 'Failed',
        paymentMethod,
        paymentTransactionRef,
        message: 'Simulated payment failure: Bank declined the demonstration transaction. No amount was charged.',
      });
    }

    const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';

    // 4. Create order & update stock safely
    const order = await executeOrderWithStockUpdate({
      userId: req.user._id,
      orderItemsInput,
      addressSnapshot,
      paymentMethod,
      paymentStatus,
      paymentTransactionRef,
      clearCartAfter,
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in customer's orders
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single order details (enforces ownership unless admin)
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email phone');
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (
      order.userId._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new ApiError(403, 'You are not authorized to view this order.'));
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel an eligible order (customer ownership enforced)
 * @route   PATCH /api/orders/:id/cancel
 * @access  Private
 */
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You are not authorized to cancel this order.'));
    }

    if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
      return next(
        new ApiError(
          400,
          `Order cannot be cancelled once it is ${order.orderStatus}.`
        )
      );
    }

    order.orderStatus = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      note: 'Order cancelled by customer.',
    });

    // Restore product stock
    for (const item of order.itemsSnapshot) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully and stock restored.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
};
