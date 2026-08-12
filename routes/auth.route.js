import express from 'express';
import {
    register,
    verify,
    login,
    forgotPassword,
    resetPassword,
} from '../controllers/auth.controller.js';
import upload from '../config/cloudinary.js';

const router = express.Router();

router.post('/register', upload.single('image'), register);
router.post('/verify', verify);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
