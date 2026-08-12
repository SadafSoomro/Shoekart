import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import dotenv from 'dotenv';
import bannerRoutes from './routes/banner.route.js';
import categoryRoutes from './routes/category.route.js';
import productRoutes from './routes/product.route.js';
import authRoutes from './routes/auth.route.js';
import orderRoutes from './routes/order.route.js';
import couponRoutes from './routes/coupon.route.js';
import adminRoutes from './routes/admin.route.js';
import connectDB from './config/db.js';

dotenv.config();
connectDB();

const app = express();

// ── CORS — must come FIRST before any other middleware ──
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── API Routes — MUST be registered BEFORE static admin panel ──
app.use('/banners', bannerRoutes);
app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/auth', authRoutes);
app.use('/orders', orderRoutes);
app.use('/coupons', couponRoutes);
app.use('/admin/api', adminRoutes);

// ── Static web admin panel — AFTER API routes ──
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

export default app;
