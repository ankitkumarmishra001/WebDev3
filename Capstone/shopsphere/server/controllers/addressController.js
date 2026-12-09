const Address = require('../models/Address');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get all saved addresses for the logged-in user
 * @route   GET /api/addresses
 * @access  Private
 */
const getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ userId: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new delivery address
 * @route   POST /api/addresses
 * @access  Private
 */
const createAddress = async (req, res, next) => {
  try {
    const {
      fullName,
      mobile,
      houseDetails,
      street,
      locality,
      city,
      state,
      postalCode,
      country,
      isDefault,
    } = req.body;

    const existingCount = await Address.countDocuments({ userId: req.user._id });
    const shouldBeDefault = Boolean(isDefault) || existingCount === 0;

    if (shouldBeDefault) {
      await Address.updateMany({ userId: req.user._id }, { isDefault: false });
    }

    const address = await Address.create({
      userId: req.user._id,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      houseDetails: houseDetails.trim(),
      street: street.trim(),
      locality: locality.trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: (country || 'India').trim(),
      isDefault: shouldBeDefault,
    });

    res.status(201).json({
      success: true,
      message: 'Address saved successfully.',
      address,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a saved address (ownership enforced)
 * @route   PUT /api/addresses/:id
 * @access  Private
 */
const updateAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, userId: req.user._id });
    if (!address) {
      return next(new ApiError(404, 'Address not found.'));
    }

    const fields = [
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

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        address[field] = String(req.body[field]).trim();
      }
    }

    if (req.body.isDefault) {
      await Address.updateMany({ userId: req.user._id }, { isDefault: false });
      address.isDefault = true;
    }

    await address.save();

    res.status(200).json({
      success: true,
      message: 'Address updated successfully.',
      address,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a saved address (ownership enforced)
 * @route   DELETE /api/addresses/:id
 * @access  Private
 */
const deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, userId: req.user._id });
    if (!address) {
      return next(new ApiError(404, 'Address not found.'));
    }

    const wasDefault = address.isDefault;
    await address.deleteOne();

    if (wasDefault) {
      const nextAddress = await Address.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
