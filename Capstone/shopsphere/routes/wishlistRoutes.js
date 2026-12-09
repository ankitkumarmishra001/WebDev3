const express = require('express');
const { body } = require('express-validator');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getWishlist);
router.post(
  '/',
  [body('productId').notEmpty().withMessage('Product ID is required.')],
  validate,
  addToWishlist
);
router.delete('/:productId', removeFromWishlist);

module.exports = router;
