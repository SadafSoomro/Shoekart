import express from 'express';
import {
    createOrder,
    getOrders,
    getOrderById,
    updateOrder,
    deleteOrder,
    getUserOrders,
} from '../controllers/order.controller.js';
import { protect, adminOnly } from '../middleware/adminAuth.js';

const router = express.Router();

// Public: create an order from the app
router.post('/', createOrder);

// Protected: get user's own orders
router.get('/my-orders', protect, getUserOrders);

// Admin only: list / manage orders
router.get('/', protect, adminOnly, getOrders);
router.get('/:id', protect, adminOnly, getOrderById);
router.put('/:id', protect, adminOnly, updateOrder);
router.delete('/:id', protect, adminOnly, deleteOrder);

export default router;
