import express from "express";
import cors from "cors";
import usersRoutes from './routes/users.routes.js';
import productsRoutes from './routes/products.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import paymentsRoutes from './routes/payments.routes.js';
import categoriesRoutes from './routes/categories.routes.js';


const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/users', usersRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use((error, _req, res, _next) => {
    console.error(error);
    if (error.name === 'MulterError') return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ message: error.message });
    if (error.code === 11000) return res.status(409).json({ message: 'Ya existe un registro con esos datos.' });
    const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
    const response = { message: status === 500 ? 'Error interno del servidor.' : error.message };
    if (process.env.NODE_ENV !== 'production' && error.message) response.details = error.message;
    return res.status(status).json(response);
});


export default app;
