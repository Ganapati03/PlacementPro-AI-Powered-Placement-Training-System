import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import MockTest from './src/models/MockTest.js';
import TestAttempt from './src/models/TestAttempt.js';

dotenv.config();

const checkData = async () => {
  try {
    await connectDB();
    const email = "student@demo.com";
    const user = await User.findOne({ email });

    if (!user) {
        console.log(`User ${email} NOT FOUND.`);
        process.exit();
    }
    
    console.log(`Checking data for: ${user.name} (${user._id})`);

    // Check Attempts
    const attempts = await TestAttempt.find({ student: user._id });
    console.log(`Test Attempts: ${attempts.length}`);
    attempts.forEach(a => console.log(` - ${a.createdAt.toISOString().split('T')[0]}: Score ${a.score}`));

    // Check Upcoming Exams (Global, not user specific usually, unless assigned)
    const upcoming = await MockTest.find({ isActive: true });
    console.log(`Active Mock Tests: ${upcoming.length}`);
    upcoming.forEach(ut => console.log(` - ${ut.title} (Created: ${ut.createdAt})`));

    process.exit();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
};

checkData();
