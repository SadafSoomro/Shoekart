import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import Category from '../models/category.model.js';
import Banner from '../models/banner.model.js';
import Order from '../models/order.model.js';
import Coupon from '../models/coupon.model.js';

// POST /admin/login — admin login
export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: (email || '').toLowerCase() });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const match = await bcrypt.compare(password || '', user.password);
        if (!match) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        if (!user.isVerified) {
            return res.status(403).json({ success: false, message: 'Please verify your email first' });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'This account does not have admin access' });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.jwtkey || 'solekart-secret',
            { expiresIn: process.env.jwtexpiry || '1d' }
        );

        res.status(200).json({
            success: true,
            message: 'Admin login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /admin/me — current admin info
export const getMe = async (req, res) => {
    try {
        const user = req.user;
        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /admin/stats — dashboard stats
export const getStats = async (req, res) => {
    try {
        const [products, categories, banners, orders, revenueData, coupons] = await Promise.all([
            Product.countDocuments(),
            Category.countDocuments(),
            Banner.countDocuments(),
            Order.countDocuments(),
            Order.aggregate([
                { $match: { status: { $ne: 'Cancelled' } } },
                { $group: { _id: null, total: { $sum: '$total' } } },
            ]),
            Coupon.countDocuments(),
        ]);

        const revenue = revenueData.length > 0 ? revenueData[0].total : 0;
        const lowStock = await Product.countDocuments({ stock: { $lte: 5 } });

        res.status(200).json({
            success: true,
            data: { products, categories, banners, orders, revenue, lowStock, coupons },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ── Products (admin CRUD) ───────────────────────────────────────────────
// Shared helper: derive discountPrice + discount % safely.
// Uses provided price, or falls back to the existing product's price.
const computeDiscount = async (req, existingPrice) => {
    const price = req.body.price !== undefined && req.body.price !== '' && req.body.price !== null
        ? Number(req.body.price)
        : existingPrice;
    if (!Number.isFinite(price) || price <= 0) return;

    if (req.body.discount !== undefined && req.body.discount !== '' && req.body.discount !== null) {
        const pct = Number(req.body.discount);
        if (Number.isFinite(pct) && pct > 0 && pct < 100) {
            req.body.discountPrice = Math.round(price - (price * pct) / 100);
            req.body.discount = pct;
        } else {
            req.body.discount = 0;
            req.body.discountPrice = null;
        }
    } else if (req.body.discountPrice !== undefined && req.body.discountPrice !== '' && req.body.discountPrice !== null) {
        const dp = Number(req.body.discountPrice);
        if (Number.isFinite(dp) && dp > 0 && dp < price) {
            req.body.discount = Math.round(((price - dp) / price) * 100);
        } else {
            req.body.discount = 0;
            req.body.discountPrice = null;
        }
    }
};

export const createProductAdmin = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) req.body.imageUrl = file.path;

        await computeDiscount(req, null);

        const product = await Product.create(req.body);
        const populated = await Product.findById(product._id).populate('category');
        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const updateProductAdmin = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) req.body.imageUrl = file.path;

        const existing = await Product.findById(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

        await computeDiscount(req, existing.price);

        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category');
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const deleteProductAdmin = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
        res.status(200).json({ success: true, message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /admin/products/discount — apply a discount % to many products at once
// body: { discount: number (0 = clear discounts), categoryId?: string }
export const applyBulkDiscount = async (req, res) => {
    try {
        const { discount, categoryId } = req.body;
        const percent = Number(discount);
        if (Number.isNaN(percent) || percent < 0 || percent >= 100) {
            return res.status(400).json({ success: false, message: 'Enter a valid discount between 0 and 99' });
        }

        const filter = categoryId ? { category: categoryId } : {};
        const products = await Product.find(filter);
        if (products.length === 0) {
            return res.status(404).json({ success: false, message: 'No products found' });
        }

        const ops = products.map((p) =>
            percent > 0
                ? Product.updateOne(
                      { _id: p._id },
                      { discount: percent, discountPrice: Math.round(p.price - (p.price * percent) / 100) }
                  )
                : Product.updateOne({ _id: p._id }, { discount: 0, discountPrice: null })
        );

        await Promise.all(ops);

        res.status(200).json({
            success: true,
            message:
                percent > 0
                    ? `${percent}% discount applied to ${products.length} products`
                    : `Discounts removed from ${products.length} products`,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ── Banners (admin CRUD) ────────────────────────────────────────────────
export const createBannerAdmin = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) req.body.imageUrl = file.path;
        const banner = await Banner.create(req.body);
        res.status(201).json({ success: true, data: banner });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const updateBannerAdmin = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) req.body.imageUrl = file.path;
        const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
        res.status(200).json({ success: true, data: banner });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const deleteBannerAdmin = async (req, res) => {
    try {
        const banner = await Banner.findByIdAndDelete(req.params.id);
        if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
        res.status(200).json({ success: true, message: 'Banner deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ── Categories (admin CRUD) ─────────────────────────────────────────────
export const createCategoryAdmin = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) req.body.imageUrl = file.path;
        const category = await Category.create(req.body);
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const updateCategoryAdmin = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) req.body.imageUrl = file.path;
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const deleteCategoryAdmin = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
        res.status(200).json({ success: true, message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
