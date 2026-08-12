import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, unique: true, uppercase: true, trim: true },
        description: { type: String, default: '' },
        type: { type: String, enum: ['percent', 'flat'], default: 'percent' },
        // percent → e.g. 20 = 20% off. flat → e.g. 500 = Rs 500 off.
        value: { type: Number, required: true, default: 0 },
        minOrder: { type: Number, default: 0 },     // minimum subtotal required
        maxDiscount: { type: Number, default: 0 },  // cap for percent coupons (0 = no cap)
        isActive: { type: Boolean, default: true },
        expiresAt: { type: Date, default: null },
        usageLimit: { type: Number, default: 0 },   // 0 = unlimited
        usedCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export default mongoose.model('Coupon', couponSchema);
