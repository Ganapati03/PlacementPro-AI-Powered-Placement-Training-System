import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';
import TestAttempt from './src/models/TestAttempt.js';
import MockTest from './src/models/MockTest.js';

dotenv.config();

const seedStudents = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // 1. Create Colleges
        const collegesData = [
            { name: 'IIT Madras', location: 'Chennai', domain: 'iitm.ac.in' },
            { name: 'NIT Trichy', location: 'Trichy', domain: 'nitt.edu' },
            { name: 'Anna University', location: 'Chennai', domain: 'annauniv.edu' }
        ];

        const createdColleges = [];
        for (const c of collegesData) {
            let college = await College.findOne({ name: c.name });
            if (!college) {
                college = await College.create(c);
                console.log(`Created College: ${college.name}`);
            } else if (!college.domain) {
                // Update existing college with domain if missing
                college.domain = c.domain;
                await college.save();
                console.log(`Updated College Domain: ${college.name} -> ${college.domain}`);
            }
            createdColleges.push(college);

            // Create College Admin
            const adminEmail = `admin.${c.name.replace(/\s+/g, '').toLowerCase()}@test.com`;
            let collegeAdmin = await User.findOne({ email: adminEmail });
            if (!collegeAdmin) {
                collegeAdmin = await User.create({
                    name: `${c.name} Admin`,
                    email: adminEmail,
                    password: 'password123',
                    role: 'college_admin',
                    college: college._id
                });
                console.log(`Created Admin for ${c.name}: ${adminEmail}`);
            }
        }

        // 2. Create Dummy Mock Test
        let mockTest = await MockTest.findOne({ title: 'Top Performer Assessment 2024' });
        if (!mockTest) {
            mockTest = await MockTest.create({
                title: 'Top Performer Assessment 2024',
                type: 'Aptitude',
                duration: 60,
                // Optional fields not in schema might be ignored by mongoose strict mode by default, checking Schema
            });
            console.log('Created Mock Test');
        }

        // 3. Create Students
        const studentsData = [
            { name: 'Aditi Rao', email: 'aditi.rao@iitm.ac.in', collegeIndex: 0, score: 98 },
            { name: 'Rahul Verma', email: 'rahul.v@nitt.edu', collegeIndex: 1, score: 95 },
            { name: 'Sneha Gupta', email: 'sneha.g@annauniv.edu', collegeIndex: 2, score: 92 },
            { name: 'Vikram Singh', email: 'vikram.s@iitm.ac.in', collegeIndex: 0, score: 88 },
            { name: 'Priya Sharma', email: 'priya.s@nitt.edu', collegeIndex: 1, score: 85 },
            { name: 'Amit Patel', email: 'amit.p@annauniv.edu', collegeIndex: 2, score: 78 },
            // Add 3rd student for IIT Madras to test Podium
            { name: 'Karthik Raja', email: 'karthik.r@iitm.ac.in', collegeIndex: 0, score: 91 }
        ];

        for (const s of studentsData) {
            // Check if user exists
            let user = await User.findOne({ email: s.email });
            if (!user) {
                user = await User.create({
                    name: s.name,
                    email: s.email,
                    password: 'password123', // Will be hashed by pre-save hook
                    role: 'student',
                    college: createdColleges[s.collegeIndex]._id,
                    department: 'CSE',
                    year: '4',
                    section: 'A'
                });
                console.log(`Created Student: ${user.name}`);
            } else {
                console.log(`Student exists: ${user.name}`);
            }

            // Create or Update Test Attempt
            const dummyAnswers = [
                {
                    questionId: new mongoose.Types.ObjectId(),
                    onModel: 'AptitudeQuestion',
                    answer: 'Option A',
                    isCorrect: true,
                    marksObtained: s.score
                }
            ];

            let attempt = await TestAttempt.findOne({ student: user._id, mockTest: mockTest._id });
            if (attempt) {
                // Update existing attempt to include answers (fix for leaderboard)
                attempt.answers = dummyAnswers;
                attempt.score = s.score; 
                await attempt.save();
                console.log(`Updated Result for ${user.name}: ${s.score}`);
            } else {
                 await TestAttempt.create({
                    student: user._id,
                    mockTest: mockTest._id,
                    score: s.score,
                    status: 'Completed',
                    startTime: new Date(Date.now() - 3600000), // 1 hour ago
                    endTime: new Date(),
                    cheatScore: 0,
                    answers: dummyAnswers
                });
                console.log(`Created Result for ${user.name}: ${s.score}`);
            }
        }

        // --- SPECIFIC SEEDING FOR KARTHIK RAJA (HISTORY) ---
        const karthik = await User.findOne({ email: 'karthik.r@iitm.ac.in' });
        if (karthik) {
            console.log('--- Creating History for Karthik Raja ---');
            const historyData = [
                { daysAgo: 28, score: 61 },
                { daysAgo: 21, score: 71 },
                { daysAgo: 14, score: 76 },
                { daysAgo: 7, score: 86 }
            ];

            for (const h of historyData) {
                const hDate = new Date();
                hDate.setDate(hDate.getDate() - h.daysAgo);

                // Check if history attempt exists to avoid dupes
                const exist = await TestAttempt.findOne({ 
                    student: karthik._id, 
                    score: h.score,
                    status: 'Completed' 
                    // This creates a loose check, allows creating multiple history items if score differs
                });

                if (!exist) {
                   await TestAttempt.create({
                        student: karthik._id,
                        mockTest: mockTest._id,
                        score: h.score,
                        status: 'Completed',
                        startTime: hDate,
                        endTime: hDate,
                        createdAt: hDate, // Important for sort
                        answers: [{
                             questionId: new mongoose.Types.ObjectId(),
                             onModel: 'AptitudeQuestion',
                             answer: 'Option A',
                             isCorrect: true,
                             marksObtained: h.score
                        }]
                    });
                    console.log(`Created History Attempt: ${h.daysAgo} days ago, Score: ${h.score}`);
                }
            }
        }

        console.log('--- Seeding Completed Successfully ---');
        console.log('Credentials:');
        studentsData.forEach(s => {
             console.log(`${s.email} / password123 (College: ${collegesData[s.collegeIndex].name})`);
        });

        process.exit();

    } catch (error) {
        console.error('Seeding Error:', error);
        process.exit(1);
    }
};

seedStudents();
