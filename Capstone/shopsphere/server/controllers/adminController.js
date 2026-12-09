const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get Admin dashboard statistics and chart datasets
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalOrders,
      totalProducts,
      totalCustomers,
      pendingOrders,
      deliveredOrders,
      lowStockProducts,
      revenueAgg,
      statusAgg,
      monthlyAgg,
      topSellingProducts,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments({ orderStatus: { $in: ['Placed', 'Confirmed', 'Shipped'] } }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      Product.find({ stock: { $lte: 10 }, status: 'active' })
        .select('name brand stock price images')
        .sort({ stock: 1 })
        .limit(8),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Product.find({ status: 'active' })
        .select('name brand price discount soldCount stock images')
        .sort({ soldCount: -1 })
        .limit(6),
      Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const totalRevenue = Math.round((revenueAgg[0]?.totalRevenue || 0) * 100) / 100;

    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const monthlyRevenue = monthlyAgg.map((m) => ({
      label: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      revenue: Math.round(m.revenue * 100) / 100,
      orders: m.orders,
    }));

    const orderStatusDistribution = statusAgg.map((s) => ({
      status: s._id,
      count: s.count,
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers,
        pendingOrders,
        deliveredOrders,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      monthlyRevenue,
      orderStatusDistribution,
      topSellingProducts,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customer orders with search & status filter
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { status = '', search = '', page = 1, limit = 15 } = req.query;
    const filter = {};

    if (status.trim()) {
      filter.orderStatus = status.trim();
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderReference: regex },
        { 'addressSnapshot.fullName': regex },
        { 'addressSnapshot.mobile': regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order fulfilment status
 * @route   PATCH /api/admin/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note } = req.body;
    const allowedStatuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

    if (!allowedStatuses.includes(orderStatus)) {
      return next(new ApiError(400, 'Invalid order status value.'));
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new ApiError(404, 'Order not found.'));
    }

    if (order.orderStatus === 'Cancelled') {
      return next(new ApiError(400, 'Cancelled orders cannot be modified.'));
    }

    if (order.orderStatus === 'Delivered' && orderStatus === 'Cancelled') {
      return next(new ApiError(400, 'Delivered orders cannot be cancelled.'));
    }

    const previousStatus = order.orderStatus;
    order.orderStatus = orderStatus;

    // If COD order is delivered, mark payment as Paid
    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }

    // If admin cancels an order, restore stock
    if (orderStatus === 'Cancelled' && previousStatus !== 'Cancelled') {
      for (const item of order.itemsSnapshot) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        });
      }
    }

    order.statusHistory.push({
      status: orderStatus,
      note: note?.trim() || `Status updated from ${previousStatus} to ${orderStatus} by Admin.`,
    });

    await order.save();

    const populated = await order.populate('userId', 'name email phone');

    res.status(200).json({
      success: true,
      message: `Order status updated to ${orderStatus}.`,
      order: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customers
 * @route   GET /api/admin/customers
 * @access  Private/Admin
 */
const getAllCustomers = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const filter = { role: 'customer' };
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ name: new RegExp(escaped, 'i') }, { email: new RegExp(escaped, 'i') }, { phone: new RegExp(escaped, 'i') }];
    }
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const [customers, total] = await Promise.all([
      User.find(filter).select('name email phone createdAt').sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
      User.countDocuments(filter),
    ]);
    res.status(200).json({
      success: true, customers,
      pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum), limit: limitNum },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all products for admin inventory management (including inactive)
 * @route   GET /api/admin/products
 * @access  Private/Admin
 */
const getAdminProducts = async (req, res, next) => {
  try {
    const { search = '', category = '', page = 1, limit = 20 } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { brand: regex }];
    }
    if (category.trim()) {
      filter.categoryId = category.trim();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all categories for admin (including inactive)
 * @route   GET /api/admin/categories
 * @access  Private/Admin
 */
const getAdminCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      categories: enriched,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  getAdminProducts,
  getAdminCategories,
};
