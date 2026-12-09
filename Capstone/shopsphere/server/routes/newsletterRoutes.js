const express = require('express');
const { body } = require('express-validator');
const { subscribe } = require('../controllers/newsletterController');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();
router.post('/subscribe', authLimiter, [body('email').isEmail().withMessage('Please provide a valid email address.')], validate, subscribe);
module.exports = router;
