import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import TestAttempt from './src/models/TestAttempt.js';

dotenv.config();

const quickCheck = async () => {
  await connectDB();
  const u = await User.findOne({ email: 'student@demo.com' });
  const count = await TestAttempt.countDocuments({ student: u._id });
  console.log(`ATTEMPTS_COUNT: ${count}`);
  process.exit();
};

quickCheck();
