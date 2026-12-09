const express = require('express');
const { body } = require('express-validator');
const {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} = require('../controllers/addressController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

const addressRules = [
  body('fullName').trim().notEmpty().withMessage('Full name is required.'),
  body('mobile')
    .trim()
    .matches(/^[0-9+\-\s]{7,15}$/)
    .withMessage('Valid mobile number is required.'),
  body('houseDetails').trim().notEmpty().withMessage('House/Building details are required.'),
  body('street').trim().notEmpty().withMessage('Street is required.'),
  body('locality').trim().notEmpty().withMessage('Locality is required.'),
  body('city').trim().notEmpty().withMessage('City is required.'),
  body('state').trim().notEmpty().withMessage('State is required.'),
  body('postalCode').trim().notEmpty().withMessage('Postal code is required.'),
  body('country').trim().notEmpty().withMessage('Country is required.'),
];

router.get('/', getAddresses);
router.post('/', addressRules, validate, createAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);

module.exports = router;
