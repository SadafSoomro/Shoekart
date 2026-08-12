// Creates (or promotes) the SoleKart admin account.
//   Email:    sadafsoomro990@gmail.com
//   Password: sadaf123
// Run:  node scripts/create-admin.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/user.model.js';

dotenv.config();

const ADMIN_EMAIL = 'sadafsoomro990@gmail.com';
const ADMIN_PASSWORD = 'sadaf123';
const ADMIN_NAME = 'SoleKart Admin';

const run = async () => {
    try {
        await connectDB();

        const existing = await User.findOne({ email: ADMIN_EMAIL });

        if (existing) {
            // Promote existing account to admin + mark verified + reset password
            existing.role = 'admin';
            existing.isVerified = true;
            existing.password = await bcrypt.hash(ADMIN_PASSWORD, 10);
            existing.name = existing.name || ADMIN_NAME;
            await existing.save();
            console.log(`✅ Existing account promoted to ADMIN: ${ADMIN_EMAIL}`);
        } else {
            await User.create({
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: await bcrypt.hash(ADMIN_PASSWORD, 10),
                role: 'admin',
                isVerified: true,
                image: '',
            });
            console.log(`✅ Admin account created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
        }

        console.log('Admin login for panel:  sadafsoomro990@gmail.com / sadaf123');
        process.exit(0);
    } catch (error) {
        console.error('Failed to create admin:', error);
        process.exit(1);
    }
};

run();
