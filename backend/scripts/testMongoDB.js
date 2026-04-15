import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const testConnection = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    
    if (!mongoURI) {
      console.error('❌ MONGODB_URI not found in .env file');
      console.log('\n📝 Add this to your backend/.env file:');
      console.log('MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crossworld');
      process.exit(1);
    }

    console.log('🔌 Testing MongoDB connection...');
    console.log('📍 URI:', mongoURI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));
    
    await mongoose.connect(mongoURI);
    
    console.log('✅ MongoDB connection successful!');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);
    
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n🔍 Common issues:');
    console.log('1. Check your password is correct');
    console.log('2. Check IP whitelist includes 0.0.0.0/0');
    console.log('3. Check connection string format');
    process.exit(1);
  }
};

testConnection();
