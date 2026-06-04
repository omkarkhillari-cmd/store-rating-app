const sequelize = require('../config/database');
const User = require('./User');
const Store = require('./Store');
const Rating = require('./Rating');

// Associations
Store.belongsTo(User, { as: 'owner', foreignKey: 'owner_id' });
User.hasMany(Store, { as: 'stores', foreignKey: 'owner_id' });

Rating.belongsTo(User, { as: 'user', foreignKey: 'user_id' });
Rating.belongsTo(Store, { as: 'store', foreignKey: 'store_id' });

User.hasMany(Rating, { as: 'ratings', foreignKey: 'user_id' });
Store.hasMany(Rating, { as: 'ratings', foreignKey: 'store_id' });

const syncDatabase = async () => {
  await sequelize.sync({ alter: true });

  // Seed admin if not exists
  const bcrypt = require('bcryptjs');
  const adminExists = await User.findOne({ where: { role: 'admin' } });
  if (!adminExists) {
    await User.create({
      name: 'System Administrator User',
      email: 'admin@storerating.com',
      password: 'Admin@123',
      address: 'System Administration Office, Main Building',
      role: 'admin'
    });
    console.log('Default admin created: admin@storerating.com / Admin@123');
  }
};

module.exports = { sequelize, User, Store, Rating, syncDatabase };
