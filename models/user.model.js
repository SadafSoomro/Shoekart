import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true },
        image: { type: String, default: '' },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
        isVerified: { type: Boolean, default: false },
        verificationCode: { type: String, default: null },
        verificationCodeExpires: { type: Date, default: null },
        resetCode: { type: String, default: null },
        resetCodeExpires: { type: Date, default: null },
    },
    { timestamps: true }
);

export default mongoose.model('User', userSchema);
