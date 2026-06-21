import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import TestAttempt from './src/models/TestAttempt.js';

dotenv.config();

const verifyData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected\n');

        const user = await User.findOne({ email: 'ganapathigouda379@gmail.com' }).populate('college');
        
        if (user) {
            console.log('✅ User Found:');
            console.log(`   Name: ${user.name}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   College: ${user.college ? user.college.name : 'Not assigned'}`);
            console.log(`   Department: ${user.department}`);
            console.log(`   Year: ${user.year}, Section: ${user.section}\n`);

            const attempts = await TestAttempt.find({ student: user._id });
            const totalScore = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
            
            console.log(`📊 Test Attempts: ${attempts.length}`);
            console.log(`🏆 Total Score: ${totalScore}\n`);
        } else {
            console.log('❌ User not found!');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyData();
