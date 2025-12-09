import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

const ensureDemoUser = async () => {
  try {
    await connectDB();
    
    const email = "student@demo.com";
    let user = await User.findOne({ email });
    
    if (user) {
        console.log("User student@demo.com already exists.");
    } else {
        console.log("Creating student@demo.com...");
        await User.create({
            name: "Demo Student",
            email: email,
            password: "password123",
            role: "student"
        });
        console.log("User created successfully.");
    }
    process.exit();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
};

ensureDemoUser();
