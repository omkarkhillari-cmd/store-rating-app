const { Op } = require('sequelize');
const { User, Store, Rating, sequelize } = require('../models');
const { validationResult } = require('express-validator');

const getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.count({ where: { role: { [Op.ne]: 'admin' } } });
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };
    if (role) where.role = role;

    const allowedSort = ['name', 'email', 'address', 'role', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const users = await User.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
      order: [[sortField, sortOrder]]
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'address', 'role']
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    let result = user.toJSON();

    if (user.role === 'store_owner') {
      const store = await Store.findOne({ where: { owner_id: user.id } });
      if (store) {
        const avgRating = await Rating.findOne({
          where: { store_id: store.id },
          attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating'],
                       [sequelize.fn('COUNT', sequelize.col('id')), 'totalRatings']]
        });
        result.store = store;
        result.avgRating = avgRating ? parseFloat(avgRating.dataValues.avgRating || 0).toFixed(1) : '0.0';
        result.totalRatings = avgRating ? parseInt(avgRating.dataValues.totalRatings) : 0;
      }
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, password, address, role } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const user = await User.create({ name, email, password, address, role: role || 'user' });
    res.status(201).json({
      id: user.id, name: user.name, email: user.email, address: user.address, role: user.role
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const allowedSort = ['name', 'email', 'address', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: Rating, as: 'ratings', attributes: ['rating'] }
      ],
      order: [[sortField, sortOrder]]
    });

    const result = stores.map(s => {
      const ratings = s.ratings || [];
      const avg = ratings.length
        ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
        : '0.0';
      return {
        id: s.id, name: s.name, email: s.email, address: s.address,
        owner: s.owner, avgRating: parseFloat(avg), totalRatings: ratings.length
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createStore = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, address, owner_id } = req.body;
    const existing = await Store.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Store email already in use' });

    if (owner_id) {
      const owner = await User.findByPk(owner_id);
      if (!owner) return res.status(404).json({ message: 'Owner user not found' });
      if (owner.role !== 'store_owner') {
        owner.role = 'store_owner';
        await owner.save();
      }
    }

    const store = await Store.create({ name, email, address, owner_id: owner_id || null });
    res.status(201).json(store);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboard, getUsers, getUserById, createUser, getStores, createStore };
