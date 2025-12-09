import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';

dotenv.config();

const checkUsers = async () => {
  try {
    await connectDB();
    console.log("Connected to DB. Fetching students...");
    
    const students = await User.find({ role: 'student' }).select('+password');
    console.log(`Found ${students.length} students.`);
    
    students.forEach(s => {
        console.log(`- Email: ${s.email} | Name: ${s.name} | ID: ${s._id}`);
    });

    if (students.length === 0) {
        console.log("No students found! You need to register or seed.");
    }

    process.exit();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
};

checkUsers();
