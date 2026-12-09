const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const ApiError = require('../utils/ApiError');

const subscribe = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return next(new ApiError(400, 'Please provide a valid email address.'));
    }

    const subscriber = await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { $set: { active: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'You are subscribed to ShopSphere updates.',
      subscriber: { email: subscriber.email, subscribedAt: subscriber.subscribedAt },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { subscribe };
