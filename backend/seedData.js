
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import TestAttempt from './src/models/TestAttempt.js';
import Submission from './src/models/Submission.js';
import MockTest from './src/models/MockTest.js';
import CodingQuestion from './src/models/CodingQuestion.js';
import connectDB from './src/config/db.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    console.log('MongoDB Connected');

    const email = 'student@example.com';
    let user = await User.findOne({ email });

    if (!user) {
      console.log('Creating User:', email);
      user = await User.create({
        name: 'Test Student',
        email: email,
        password: 'password', // Will be hashed by pre-save hook usually if using bcrypt in model
        role: 'student',
        department: 'CSE',
        year: '4',
        college: new mongoose.Types.ObjectId() // Dummy college ID
      });
    } else {
        console.log('User found:', user._id);
    }

    // 1. Create Dummy Mock Test
    let mockTest = await MockTest.findOne({ title: 'Seed Performance Test' });
    if (!mockTest) {
        mockTest = await MockTest.create({
            title: 'Seed Performance Test',
            type: 'Full', // Correct enum value
            duration: 60,
            isActive: true
            // sections: [] // Optional
        });
    }

    // 2. Clear existing attempts/submissions for clean graph
    await TestAttempt.deleteMany({ student: user._id });
    await Submission.deleteMany({ student: user._id });
    console.log('Cleared old data');

    // 3. Seed Test Attempts (Performance Graph - Last 7 days)
    const attempts = [];
    const today = new Date();
    
    // Day 1: Low score
    attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 45,
        startTime: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
        status: 'Completed'
    });
    // Day 2: Improvement
    attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 55,
        startTime: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        status: 'Completed'
    });
    // Day 3: Dip
    attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 50,
        startTime: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
        status: 'Completed'
    });
    // Day 4: Rise
    attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 65,
        startTime: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        status: 'Completed'
    });
    // Day 5: Good
    attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 75,
        startTime: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        status: 'Completed'
    });
    // Day 6: Excellent
    attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 85,
        startTime: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        status: 'Completed'
    });
     // Day 7: Checkpoint
     attempts.push({
        student: user._id,
        mockTest: mockTest._id,
        score: 82,
        startTime: new Date(),
        status: 'Completed'
    });

    await TestAttempt.insertMany(attempts);
    console.log('Seeded 7 Test Attempts');

    // 4. Seed Coding Submissions
    // Need a dummy coding question
    let codingQ = await CodingQuestion.findOne({ title: 'Seed Array Sum' });
    if (!codingQ) {
        codingQ = await CodingQuestion.create({
            title: 'Seed Array Sum',
            description: 'Find sum of array',
            difficulty: 'Easy'
        });
    }

    const submissions = [
        {
            student: user._id,
            codingQuestion: codingQ._id,
            code: 'print("hello")',
            language: 'python',
            status: 'Accepted',
            submittedAt: new Date()
        },
        {
            student: user._id,
            codingQuestion: codingQ._id,
            code: 'print("error")',
            language: 'python',
            status: 'Wrong Answer',
            submittedAt: new Date(today.getTime() - 10000)
        },
        {
            student: user._id,
            codingQuestion: codingQ._id,
            code: 'while(true);',
            language: 'cpp',
            status: 'Time Limit Exceeded',
            submittedAt: new Date(today.getTime() - 20000)
        }
    ];

    await Submission.insertMany(submissions);
    console.log('Seeded 3 Submissions');

    console.log('SEEDING COMPLETE. Login as student@example.com / password');
    process.exit();

  } catch (error) {
    console.error('Seeding failed:', JSON.stringify(error, null, 2));
    process.exit(1);
  }
};

seedData();
