
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TestAttempt from './src/models/TestAttempt.js';
import MockTest from './src/models/MockTest.js';
import User from './src/models/User.js';

dotenv.config();

const TARGET_STUDENT_ID = '69513178bcd6875cbbfbd58f';

const seedAnalytics = async () => {
  try {
    console.log('Connecting to MongoDB...', process.env.MONGO_URI ? 'URL Found' : 'URL Missing');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
    console.log('Connected to MongoDB');

    // 1. Verify Student Exists
    const student = await User.findById(TARGET_STUDENT_ID);
    if (!student) {
        console.error(`Student with ID ${TARGET_STUDENT_ID} not found. Please create the user first.`);
        process.exit(1);
    }
    console.log(`Found Student: ${student.name}`);

    // 2. Get or Create a MockTest for reference
    let mockTest = await MockTest.findOne();
    if (!mockTest) {
        console.log('No MockTest found, creating a dummy one...');
        mockTest = await MockTest.create({
            title: 'General Aptitude & Coding Assessment',
            type: 'Full',
            duration: 60,
            questions: [] // Simplified
        });
    }

    // 3. Generate 15 Test Attempts over last 30 days
    console.log('Clearing existing attempts for this student...');
    await TestAttempt.deleteMany({ student: TARGET_STUDENT_ID });

    const attempts = [];
    const today = new Date();

    for (let i = 0; i < 15; i++) {
        // Distribute dates: some today, some last week, some 3 weeks ago
        const daysAgo = Math.floor(Math.random() * 30); 
        const date = new Date(today);
        date.setDate(date.getDate() - daysAgo);

        // Score trend: Older tests (higher daysAgo) have lower scores
        // Base score 40, max addition 50. 
        // Improvement factor: (30 - daysAgo)/30 * 40 => recent days get +40 boost
        const trendBoost = ((30 - daysAgo) / 30) * 40; 
        const randomVar = Math.random() * 20;
        const score = Math.min(100, Math.round(40 + trendBoost + randomVar));

        attempts.push({
            student: TARGET_STUDENT_ID,
            mockTest: mockTest._id,
            startTime: date,
            endTime: new Date(date.getTime() + 60 * 60 * 1000), // +1 hour
            score: score,
            status: 'Completed',
            createdAt: date, // Important for analytics grouping
            cheatScore: Math.floor(Math.random() * 5) // Low cheat score
        });
    }

    await TestAttempt.insertMany(attempts);
    console.log(`Successfully seeded ${attempts.length} test attempts for ${student.name}`);
    console.log('Sample Scores:', attempts.map(a => `${a.createdAt.toISOString().split('T')[0]}: ${a.score}`).sort());

    process.exit();
  } catch (error) {
    console.error('Error seeding analytics:', error.message);
    if (error.cause) console.error('Cause:', error.cause);
    process.exit(1);
  }
};

seedAnalytics();
