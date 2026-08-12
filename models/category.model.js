import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name: { type: String },
    description: { type: String },
    imageUrl: { type: String }
}, { timestamps: true });

export default mongoose.model('Category', categorySchema);
