import mongoose from 'mongoose';
import dns from 'node:dns';

// Fix for querySrv ECONNREFUSED in Node.js
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = async () => {
    try {
        if (process.env.database) {
            await mongoose.connect(process.env.database);
        }
        console.log('database connected');
    } catch (error) {
        console.error('Database connection failed', error);
        process.exit(1);
    }
};

export default connectDB;
