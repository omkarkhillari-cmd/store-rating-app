const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const { getStores, submitRating } = require('../controllers/storeController');
const { getOwnerDashboard } = require('../controllers/ownerController');

// Normal user routes
router.get('/', authenticate, authorize('user', 'admin'), getStores);
router.post('/rate', authenticate, authorize('user'), [
  body('store_id').isInt().withMessage('Valid store ID required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5')
], submitRating);

// Store owner routes
router.get('/owner/dashboard', authenticate, authorize('store_owner'), getOwnerDashboard);

module.exports = router;
