import Product from '../models/product.model.js';

// Helper: compute discountPrice from price + discount percentage
// If discountPrice provided directly, keep it and derive discount %.
const applyDiscount = (body) => {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0) return body;

    const hasDiscount = body.discount !== undefined && body.discount !== null && body.discount !== '';
    const hasDiscountPrice = body.discountPrice !== undefined && body.discountPrice !== null && body.discountPrice !== '';

    if (hasDiscount) {
        const percent = Number(body.discount);
        if (Number.isFinite(percent) && percent > 0 && percent < 100) {
            body.discountPrice = Math.round(price - (price * percent) / 100);
            return body;
        }
        // 0% or invalid discount -> clear discount
        body.discount = 0;
        body.discountPrice = null;
        return body;
    }

    if (hasDiscountPrice) {
        const dp = Number(body.discountPrice);
        if (Number.isFinite(dp) && dp > 0 && dp < price) {
            body.discount = Math.round(((price - dp) / price) * 100);
            return body;
        }
    }

    body.discount = 0;
    body.discountPrice = null;
    return body;
};

export const createProduct = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) {
            req.body.imageUrl = file.path;
        }
        req.body = applyDiscount(req.body);
        const product = await Product.create(req.body);
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const getProducts = async (req, res) => {
    try {
        const products = await Product.find().populate('category');
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('category');
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const file = req.file || (req.files && req.files[0]);
        if (file) {
            req.body.imageUrl = file.path;
        }
        req.body = applyDiscount(req.body);
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.status(200).json({ success: true, message: "Product deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
