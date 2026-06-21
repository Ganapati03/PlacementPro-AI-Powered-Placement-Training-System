
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';

dotenv.config();

const debug = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('--- Colleges ---');
        const colleges = await College.find({});
        colleges.forEach(c => console.log(`ID: ${c._id}, Name: ${c.name}, Domain: ${c.domain}`));

        console.log('\n--- Users (Admins) ---');
        const admins = await User.find({ role: { $in: ['college_admin', 'admin'] } }).populate('college');
        admins.forEach(u => console.log(`Name: ${u.name}, Email: ${u.email}, Role: ${u.role}, CollegeID: ${u.college?._id}, CollegeName: ${u.college?.name}`));

        console.log('\n--- Users (Students) ---');
        const students = await User.find({ role: 'student' }).populate('college');
        students.forEach(u => console.log(`Name: ${u.name}, Email: ${u.email}, Dept: ${u.department}, CollegeID: ${u.college?._id}, CollegeName: ${u.college?.name}`));

        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

debug();
