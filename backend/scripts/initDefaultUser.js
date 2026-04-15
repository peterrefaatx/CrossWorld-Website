import bcrypt from 'bcryptjs';
import UserModel from '../models/mongoose/User.js';

export const createDefaultAdmin = async () => {
  try {
    // Check if any users exist
    const userCount = await UserModel.countDocuments();
    
    if (userCount === 0) {
      console.log('📝 No users found. Creating default admin...');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await UserModel.create({
        email: 'admin@crossworld.com',
        password: hashedPassword,
        full_name: 'Admin',
        role: 'admin'
      });
      
      console.log('✅ Default admin created!');
      console.log('   Email: admin@crossworld.com');
      console.log('   Password: admin123');
      console.log('   ⚠️  CHANGE THIS PASSWORD IMMEDIATELY!');
    }
  } catch (error) {
    console.error('❌ Failed to create default admin:', error.message);
  }
};
