const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get products with search, category, price, brand, rating filters, sorting & pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      brand = '',
      minPrice,
      maxPrice,
      minRating,
      featured,
      deals,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { status: 'active' };

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { brand: regex }];
    }

    if (category.trim()) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(category.trim());
      if (isObjectId) {
        filter.categoryId = category.trim();
      } else {
        const catDoc = await Category.findOne({ slug: category.trim().toLowerCase() });
        if (catDoc) {
          filter.categoryId = catDoc._id;
        } else {
          // Category slug not found -> return empty results cleanly
          return res.status(200).json({
            success: true,
            products: [],
            brands: [],
            pagination: { total: 0, page: 1, pages: 0, limit: Number(limit) },
          });
        }
      }
    }

    if (brand.trim()) {
      filter.brand = new RegExp(`^${brand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    if (minRating !== undefined && minRating !== '') {
      filter.rating = { $gte: Number(minRating) };
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (deals === 'true') {
      filter.discount = { $gte: 15 };
    }

    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'popular':
        sortOption = { soldCount: -1, rating: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1, reviewCount: -1 };
        break;
      case 'discount':
        sortOption = { discount: -1 };
        break;
      case 'newest':
      default:
        sortOption = { createdAt: -1 };
        break;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, brands] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
      Product.distinct('brand', { status: 'active' }),
    ]);

    res.status(200).json({
      success: true,
      products,
      brands: brands.sort(),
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
 * @desc    Get single product details + related products
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('categoryId', 'name slug');
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    const relatedProducts = await Product.find({
      categoryId: product.categoryId?._id || product.categoryId,
      _id: { $ne: product._id },
      status: 'active',
    })
      .populate('categoryId', 'name slug')
      .limit(4)
      .sort({ soldCount: -1 });

    res.status(200).json({
      success: true,
      product,
      relatedProducts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discount,
      images,
      categoryId,
      brand,
      stock,
      variants,
      specifications,
      featured,
      status,
    } = req.body;

    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return next(new ApiError(404, 'Selected category does not exist.'));
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      discount: Number(discount) || 0,
      images: Array.isArray(images) && images.length > 0 ? images : [],
      categoryId,
      brand: brand.trim(),
      stock: Number(stock) || 0,
      variants: Array.isArray(variants) ? variants : [],
      specifications: specifications || {},
      featured: Boolean(featured),
      status: status || 'active',
    });

    const populated = await product.populate('categoryId', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    const updatableFields = [
      'name',
      'description',
      'price',
      'discount',
      'images',
      'categoryId',
      'brand',
      'stock',
      'variants',
      'specifications',
      'featured',
      'status',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    await product.save();
    const populated = await product.populate('categoryId', 'name slug');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a customer review to a product
 * @route   POST /api/products/:id/reviews
 * @access  Private
 */
const addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new ApiError(404, 'Product not found.'));
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.userId.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return next(new ApiError(400, 'You have already reviewed this product.'));
    }

    product.reviews.push({
      userId: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment: comment.trim(),
    });

    product.reviewCount = product.reviews.length;
    const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.rating = Math.round((totalRating / product.reviews.length) * 10) / 10;

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductReview,
};
