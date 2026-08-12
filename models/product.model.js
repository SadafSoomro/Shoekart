import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    imageUrl: { type: String },
    stock: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },        // discount percentage e.g. 15 = 15% off
    discountPrice: { type: Number, default: null } // final price after discount
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
