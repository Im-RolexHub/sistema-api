require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const usersRoutes = require('./modules/users/routes');
const authRoutes = require('./modules/auth/routes');
const productsRoutes = require('./modules/products/routes');
const ordersRoutes = require('./modules/orders/routes');
const { notFound } = require('./modules/core/notFound');
const errorHandler = require('./modules/core/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares de seguridad y parsing
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);

// Middleware 404 (ruta no encontrada)
app.use(notFound);

// Middleware de manejo de errores
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
  });
}

module.exports = app;
