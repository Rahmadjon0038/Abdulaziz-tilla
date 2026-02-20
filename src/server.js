const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const { port } = require('./config/env');
const { swaggerSpec } = require('./config/swagger');
const { seededCredentials } = require('./db');

const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');
const bannersRoutes = require('./routes/banners.routes');
const goldRoutes = require('./routes/gold.routes');
const favoritesRoutes = require('./routes/favorites.routes');
const cartRoutes = require('./routes/cart.routes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({
    message: 'Gold Shop API ishlayapti',
    docs: '/docs'
  });
});

app.get('/docs.json', (_req, res) => {
  res.json(swaggerSpec);
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/banners', bannersRoutes);
app.use('/api/golds', goldRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/cart', cartRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route topilmadi' });
});

app.use((error, _req, res, _next) => {
  // Express default xatolik handleri o'rniga yagona format qaytaramiz
  console.error(error);
  res.status(500).json({ message: 'Server xatoligi' });
});

const server = app.listen(port, () => {
  console.log(`Server ishga tushdi: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/docs`);
  console.log('Default foydalanuvchilar:');
  seededCredentials.forEach((item) => {
    console.log(
      `- ${item.role.toUpperCase()}: email=${item.email} password=${item.password}`
    );
  });
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} band. .env dagi PORT ni o'zgartiring yoki band processni to'xtating.`);
    return;
  }

  throw error;
});
