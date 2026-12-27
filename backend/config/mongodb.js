const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        console.log('MongoDB connected successfully');
    } catch (error) {
        throw new Error('MongoDB connection failed', { cause: error });
    }
}

module.exports = connectDB;