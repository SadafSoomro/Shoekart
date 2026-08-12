import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        category: { type: String, default: 'General' },
        price: { type: Number, required: true },
        originalPrice: { type: Number, default: null },
        quantity: { type: Number, required: true, min: 1 },
        image: { type: String, default: '' },
        color: { type: String, default: '' },
        size: { type: String, default: '' },
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        orderId: { type: String, required: true, unique: true },
        user: {
            name: { type: String, default: '' },
            email: { type: String, default: '' },
            phone: { type: String, default: '' },
        },
        shipping: {
            fullName: { type: String, default: '' },
            phone: { type: String, default: '' },
            street: { type: String, default: '' },
            city: { type: String, default: '' },
            state: { type: String, default: '' },
            country: { type: String, default: '' },
            postalCode: { type: String, default: '' },
        },
        items: { type: [orderItemSchema], default: [] },
        subtotal: { type: Number, default: 0 },
        delivery: { type: Number, default: 0 },
        couponCode: { type: String, default: '' },
        couponDiscount: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
        paymentMethod: { type: String, enum: ['Cash', 'Card'], default: 'Cash' },
        status: {
            type: String,
            enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
            default: 'Pending',
        },
    },
    { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
