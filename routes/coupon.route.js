import express from 'express';
import { applyCoupon } from '../controllers/coupon.controller.js';

const router = express.Router();

// Public: validate + apply a coupon (used by the app checkout)
router.post('/apply', applyCoupon);

export default router;
