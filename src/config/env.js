const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'change_this_super_secret',
  dbPath: process.env.DB_PATH || './data/app.db',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@goldshop.uz',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin123!',
  demoUserEmail: process.env.DEMO_USER_EMAIL || 'user@goldshop.uz',
  demoUserPassword: process.env.DEMO_USER_PASSWORD || 'User123!'
};
