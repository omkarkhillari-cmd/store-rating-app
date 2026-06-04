const { Op } = require('sequelize');
const { Store, Rating, User, sequelize } = require('../models');
const { validationResult } = require('express-validator');

const getStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const allowedSort = ['name', 'address', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      include: [{ model: Rating, as: 'ratings', attributes: ['rating', 'user_id'] }],
      order: [[sortField, sortOrder]]
    });

    const userId = req.user.id;
    const result = stores.map(s => {
      const ratings = s.ratings || [];
      const avg = ratings.length
        ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
        : '0.0';
      const userRating = ratings.find(r => r.user_id === userId);
      return {
        id: s.id, name: s.name, email: s.email, address: s.address,
        avgRating: parseFloat(avg),
        totalRatings: ratings.length,
        userRating: userRating ? userRating.rating : null
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const submitRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { store_id, rating } = req.body;
    const store = await Store.findByPk(store_id);
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const [ratingRecord, created] = await Rating.findOrCreate({
      where: { user_id: req.user.id, store_id },
      defaults: { rating }
    });

    if (!created) {
      ratingRecord.rating = rating;
      await ratingRecord.save();
    }

    res.json({ message: created ? 'Rating submitted' : 'Rating updated', rating: ratingRecord });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStores, submitRating };
