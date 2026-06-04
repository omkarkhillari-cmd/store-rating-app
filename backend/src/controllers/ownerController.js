const { Store, Rating, User, sequelize } = require('../models');

const getOwnerDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({ where: { owner_id: req.user.id } });
    if (!store) return res.status(404).json({ message: 'No store found for this owner' });

    const ratings = await Rating.findAll({
      where: { store_id: store.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    const avg = ratings.length
      ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
      : '0.0';

    res.json({
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      avgRating: parseFloat(avg),
      totalRatings: ratings.length,
      ratings: ratings.map(r => ({
        id: r.id,
        rating: r.rating,
        user: r.user,
        submittedAt: r.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getOwnerDashboard };
