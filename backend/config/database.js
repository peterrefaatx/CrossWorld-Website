import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    const isProd = process.env.NODE_ENV === 'production';

    if (!mongoURI) {
      if (isProd) {
        console.error('❌ FATAL: MONGODB_URI environment variable is required in production.');
      } else {
        console.log('⚠️  MongoDB URI not found. Using JSON file database.');
      }
      return false;
    }

    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    if (process.env.NODE_ENV !== 'production') {
      console.log('⚠️  Falling back to JSON file database');
    }
    return false;
  }
};

export default connectDB;
