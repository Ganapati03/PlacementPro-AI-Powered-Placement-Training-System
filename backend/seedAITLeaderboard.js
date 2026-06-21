import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';
import TestAttempt from './src/models/TestAttempt.js';
import MockTest from './src/models/MockTest.js';

dotenv.config();

const seedAITLeaderboard = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // 1. Create or Find AIT College
        let aitCollege = await College.findOne({ name: 'AIT Bangalore' });
        if (!aitCollege) {
            aitCollege = await College.create({
                name: 'AIT Bangalore',
                location: 'Bangalore',
                domain: 'ait.edu.in'
            });
            console.log('✅ Created AIT Bangalore College');
        } else {
            console.log('✅ AIT Bangalore College already exists');
        }

        // 2. Create or Find Mock Test
        let mockTest = await MockTest.findOne({ title: 'Placement Readiness Test 2024' });
        if (!mockTest) {
            mockTest = await MockTest.create({
                title: 'Placement Readiness Test 2024',
                type: 'Aptitude',
                duration: 60,
            });
            console.log('✅ Created Mock Test');
        } else {
            console.log('✅ Mock Test already exists');
        }

        // 3. Create Students for AIT College
        const studentsData = [
            {
                name: 'Ganapathi Gouda',
                email: 'ganapathigouda379@gmail.com',
                department: 'CSE',
                year: '4',
                section: 'A',
                score: 98,
                tests: 5,
                position: 1
            },
            {
                name: 'Rajesh Kumar',
                email: 'rajesh.kumar@ait.edu.in',
                department: 'CSE',
                year: '4',
                section: 'A',
                score: 95,
                tests: 4,
                position: 2
            },
            {
                name: 'Priya Sharma',
                email: 'priya.sharma@ait.edu.in',
                department: 'CSE',
                year: '4',
                section: 'B',
                score: 92,
                tests: 4,
                position: 3
            },
            // Additional students for more realistic leaderboard
            {
                name: 'Amit Patel',
                email: 'amit.patel@ait.edu.in',
                department: 'CSE',
                year: '3',
                section: 'A',
                score: 88,
                tests: 3,
                position: 4
            },
            {
                name: 'Sneha Reddy',
                email: 'sneha.reddy@ait.edu.in',
                department: 'ECE',
                year: '4',
                section: 'A',
                score: 85,
                tests: 3,
                position: 5
            },
            {
                name: 'Vikram Singh',
                email: 'vikram.singh@ait.edu.in',
                department: 'CSE',
                year: '4',
                section: 'A',
                score: 82,
                tests: 3,
                position: 6
            }
        ];

        for (const studentData of studentsData) {
            try {
                // Check if user exists
                let user = await User.findOne({ email: studentData.email });
                
                if (!user) {
                    user = await User.create({
                        name: studentData.name,
                        email: studentData.email,
                        password: 'password123', // Will be hashed by pre-save hook
                        role: 'student',
                        college: aitCollege._id,
                        department: studentData.department,
                        year: studentData.year,
                        section: studentData.section
                    });
                    console.log(`✅ Created Student: ${user.name} (${user.email})`);
                } else {
                    // Update existing user to ensure they're in AIT college
                    user.college = aitCollege._id;
                    user.department = studentData.department;
                    user.year = studentData.year;
                    user.section = studentData.section;
                    // Don't update password for existing users to avoid re-hashing issues
                    await user.save();
                    console.log(`✅ Updated Student: ${user.name} (${user.email})`);
                }

                // Delete existing test attempts for this user to avoid duplicates
                const deleted = await TestAttempt.deleteMany({ student: user._id });
                console.log(`   🗑️  Deleted ${deleted.deletedCount} old test attempts`);

                // Create multiple test attempts to build up the score
                for (let i = 0; i < studentData.tests; i++) {
                    const scorePerTest = Math.floor(studentData.score / studentData.tests);
                    const dummyAnswers = [{
                        questionId: new mongoose.Types.ObjectId(),
                        onModel: 'AptitudeQuestion',
                        answer: 'Option A',
                        isCorrect: true,
                        marksObtained: scorePerTest
                    }];

                    const testDate = new Date();
                    testDate.setDate(testDate.getDate() - (studentData.tests - i) * 7); // Space tests 1 week apart

                    await TestAttempt.create({
                        student: user._id,
                        mockTest: mockTest._id,
                        score: scorePerTest,
                        status: 'Completed',
                        startTime: new Date(testDate.getTime() - 3600000), // 1 hour before end
                        endTime: testDate,
                        createdAt: testDate,
                        cheatScore: 0,
                        answers: dummyAnswers
                    });
                }

                console.log(`   📊 Created ${studentData.tests} test attempts with total score: ${studentData.score}`);
            } catch (error) {
                console.error(`❌ Error processing ${studentData.email}:`, error.message);
            }
        }

        console.log('\n🎉 === AIT Leaderboard Seeding Completed Successfully ===');
        console.log('\n📋 Login Credentials:');
        console.log('━'.repeat(60));
        studentsData.forEach((s, index) => {
            console.log(`${index + 1}. ${s.name}`);
            console.log(`   Email: ${s.email}`);
            console.log(`   Password: password123`);
            console.log(`   Position: #${s.position} | Score: ${s.score} | Tests: ${s.tests}`);
            console.log('');
        });
        console.log('━'.repeat(60));
        console.log('\n🏆 Podium Positions:');
        console.log('   🥇 1st: Ganapathi Gouda (98 points)');
        console.log('   🥈 2nd: Rajesh Kumar (95 points)');
        console.log('   🥉 3rd: Priya Sharma (92 points)');

        process.exit();

    } catch (error) {
        console.error('❌ Seeding Error:', error);
        process.exit(1);
    }
};

seedAITLeaderboard();
