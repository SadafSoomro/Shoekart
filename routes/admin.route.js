import express from 'express';
import upload from '../config/cloudinary.js';
import { protect, adminOnly } from '../middleware/adminAuth.js';
import {
    adminLogin,
    getMe,
    getStats,
    createProductAdmin,
    updateProductAdmin,
    deleteProductAdmin,
    applyBulkDiscount,
    createBannerAdmin,
    updateBannerAdmin,
    deleteBannerAdmin,
    createCategoryAdmin,
    updateCategoryAdmin,
    deleteCategoryAdmin,
} from '../controllers/admin.controller.js';
import {
    getOrders,
    updateOrder,
    deleteOrder,
} from '../controllers/order.controller.js';
import {
    getCoupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
} from '../controllers/coupon.controller.js';
import {
    getProducts,
} from '../controllers/product.controller.js';
import {
    getBanners,
} from '../controllers/banner.controller.js';
import {
    getCategories,
} from '../controllers/category.controller.js';

const router = express.Router();

// Public
router.post('/login', adminLogin);

// Protected (admin only)
router.get('/me', protect, adminOnly, getMe);
router.get('/stats', protect, adminOnly, getStats);

// Orders
router.get('/orders', protect, adminOnly, getOrders);
router.put('/orders/:id', protect, adminOnly, updateOrder);
router.delete('/orders/:id', protect, adminOnly, deleteOrder);

// Products
router.get('/products', protect, adminOnly, getProducts);
router.post('/products', protect, adminOnly, upload.any(), createProductAdmin);
router.post('/products/discount', protect, adminOnly, applyBulkDiscount);
router.put('/products/:id', protect, adminOnly, upload.any(), updateProductAdmin);
router.delete('/products/:id', protect, adminOnly, deleteProductAdmin);

// Banners
router.get('/banners', protect, adminOnly, getBanners);
router.post('/banners', protect, adminOnly, upload.any(), createBannerAdmin);
router.put('/banners/:id', protect, adminOnly, upload.any(), updateBannerAdmin);
router.delete('/banners/:id', protect, adminOnly, deleteBannerAdmin);

// Categories
router.get('/categories/getcategory', protect, adminOnly, getCategories);
router.post('/categories', protect, adminOnly, upload.any(), createCategoryAdmin);
router.put('/categories/:id', protect, adminOnly, upload.any(), updateCategoryAdmin);
router.delete('/categories/:id', protect, adminOnly, deleteCategoryAdmin);

// Coupons
router.get('/coupons', protect, adminOnly, getCoupons);
router.post('/coupons', protect, adminOnly, createCoupon);
router.put('/coupons/:id', protect, adminOnly, updateCoupon);
router.delete('/coupons/:id', protect, adminOnly, deleteCoupon);

export default router;
