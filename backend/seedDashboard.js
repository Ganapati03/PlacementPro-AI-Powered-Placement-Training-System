import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import MockTest from './src/models/MockTest.js';
import TestAttempt from './src/models/TestAttempt.js';
import Notification from './src/models/Notification.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('Seeding Dashboard Data...');

    // 1. Find a Student User (or create one if none exist)
    let student = await User.findOne({ email: 'student@demo.com' });
    if (!student) {
        console.log("No student found, creating one...");
        student = await User.create({
            name: "Demo Student",
            email: "student@demo.com",
            password: "password123",
            role: "student"
        });
    }
    console.log(`Targeting Student: ${student.name} (${student._id})`);

    // 2. Clear existing relevant data for cleanliness (Optional, but good for reliable demo)
    // await Notification.deleteMany({}); 
    // await MockTest.deleteMany({});
    // await TestAttempt.deleteMany({});

    // 3. Create Notifications
    await Notification.create([
        {
            userId: student._id,
            title: "Welcome to AI Placement System",
            message: "Get started by taking a diagnostic test.",
            type: "info"
        },
        {
            userId: student._id,
            title: "New Mock Test Added",
            message: "A new standard Full Stack mock test is available.",
            type: "success"
        },
        {
            userId: null, // Global
            title: "System Maintenance",
            message: "Scheduled maintenance on Sunday 2 AM.",
            type: "warning"
        }
    ]);
    console.log("Notifications created.");

    // 4. Create Upcoming Exams (MockTests)
    const upcomingTests = await MockTest.create([
        {
            title: "TCS NQT Simulation",
            type: "Full",
            duration: 180,
            sections: [],
            isActive: true,
            createdAt: new Date(Date.now() + 86400000 * 2) // 2 days from now
        },
        {
            title: "Accenture Coding Round",
            type: "Coding",
            duration: 45,
            sections: [],
            isActive: true,
            createdAt: new Date(Date.now() + 86400000 * 5) // 5 days from now
        },
         {
            title: "Wipro Aptitude Bluster",
            type: "Aptitude",
            duration: 60,
            sections: [],
            isActive: true,
            createdAt: new Date(Date.now() + 86400000 * 10) // 10 days from now
        }
    ]);
    console.log("Upcoming Mock Tests created.");

    // 5. Create Test Attempts (Past Performance)
    // Needs a valid mock test ID to reference, lets use the first upcoming one or create a dummy "Past" one
    const pastTest = await MockTest.create({
        title: "Baseline Assessment",
        type: "Full",
        duration: 60
    });

    const today = new Date();
    await TestAttempt.create([
        {
            student: student._id,
            mockTest: pastTest._id,
            score: 75,
            status: 'Completed',
            createdAt: new Date(today.getTime() - 86400000 * 1) // Yesterday
        },
        {
            student: student._id,
            mockTest: pastTest._id,
            score: 60,
            status: 'Completed',
            createdAt: new Date(today.getTime() - 86400000 * 3) // 3 days ago
        },
        {
            student: student._id,
            mockTest: pastTest._id,
            score: 85,
            status: 'Completed',
            createdAt: new Date(today.getTime() - 86400000 * 5) // 5 days ago
        },
        {
            student: student._id,
            mockTest: pastTest._id,
            score: 90,
            status: 'Completed',
            createdAt: new Date(today.getTime() - 86400000 * 6) // 6 days ago
        }
    ]);
    console.log("Test Attempts created.");

    console.log('--- SEEDING COMPLETE ---');
    console.log('You can now log in as:', student.email);
    console.log('Password: password123 (if newly created) or your existing password');
    
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
