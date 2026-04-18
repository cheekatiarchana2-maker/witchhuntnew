const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    console.warn('⚠️ Running with in-memory fallback storage.');
    return false;
  }
};

module.exports = connectDB;