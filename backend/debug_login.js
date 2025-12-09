
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const checkLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
    console.log('Connected to DB');

    const email = 'admin@example.com';
    const password = 'adminpassword';

    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
        console.log('User not found');
        process.exit();
    }

    console.log('User found:', user.email);
    console.log('Stored Hash:', user.password);

    const isMatch = await user.matchPassword(password);
    console.log('Password Match Result:', isMatch);

    // Also check explicit bcrypt compare manually
    const manualMatch = await bcrypt.compare(password, user.password);
    console.log('Manual Bcrypt Match:', manualMatch);

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkLogin();
