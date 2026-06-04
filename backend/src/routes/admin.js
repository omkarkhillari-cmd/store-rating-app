const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const {
  getDashboard, getUsers, getUserById, createUser, getStores, createStore
} = require('../controllers/adminController');

const adminOnly = [authenticate, authorize('admin')];

const passwordRules = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8-16 characters')
  .matches(/[A-Z]/)
  .withMessage('Must include uppercase')
  .matches(/[!@#$%^&*(),.?":{}|<>]/)
  .withMessage('Must include special character');

router.get('/dashboard', ...adminOnly, getDashboard);
router.get('/users', ...adminOnly, getUsers);
router.get('/users/:id', ...adminOnly, getUserById);
router.post('/users', ...adminOnly, [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 chars'),
  body('email').isEmail().withMessage('Invalid email'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 chars'),
  passwordRules,
  body('role').optional().isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role')
], createUser);

router.get('/stores', ...adminOnly, getStores);
router.post('/stores', ...adminOnly, [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 chars'),
  body('email').isEmail().withMessage('Invalid email'),
  body('address').isLength({ min: 1, max: 400 }).withMessage('Address required, max 400 chars'),
  body('owner_id').optional().isInt().withMessage('Invalid owner ID')
], createStore);

module.exports = router;
