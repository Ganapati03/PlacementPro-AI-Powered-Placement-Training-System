
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';

dotenv.config();

const fixAtriaData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
        console.log('✅ Connected to DB');

        // 1. Find or Create College
        let college = await College.findOne({ name: { $regex: 'Atria', $options: 'i' } });
        if (!college) {
            console.log('🏛️ Creating College...');
            college = await College.create({
                name: 'Atria Institute of Technology',
                location: 'Bangalore, India', // Changed from address
                website: 'atria.edu',
                domain: 'atria.edu'
            });
            console.log('   ✅ College Created:', college._id);
        } else {
            console.log('✅ Found College:', college.name);
        }

        // 2. Find or Create College Admin
        const adminEmail = 'atria@example.com';
        let admin = await User.findOne({ email: adminEmail });
        
        if (!admin) {
            console.log(`👤 Creating Admin: ${adminEmail}`);
            try {
                admin = await User.create({
                    name: 'Atria Admin',
                    email: adminEmail,
                    password: 'password123',
                    role: 'college_admin',
                    college: college._id,
                    isVerified: true
                });
                console.log('   ✅ Admin Created');
            } catch (err) {
                console.error('   ❌ Admin Creation Failed:', err.message);
            }
        } else {
            console.log('✅ Found Admin:', admin.name);
            try {
               if (!admin.college || admin.college.toString() !== college._id.toString()) {
                    console.log('   🔗 Linking Admin to College...');
                    admin.college = college._id;
                    admin.role = 'college_admin'; 
                    await admin.save();
                    console.log('   ✅ Admin Linked');
                }
            } catch (err) {
                 console.error('   ⚠️ Failed to update Admin (non-fatal):', err.message);
            }
        }

        // 3. Link Student
        const studentEmail = 'ganapathigouda592@gmail.com';
        let student = await User.findOne({ email: studentEmail });
        
        if (student) {
            console.log(`🎓 Found Student: ${student.name}`);
            if (!student.college || student.college.toString() !== college._id.toString()) {
                console.log('   🔗 Linking Student to Atria College...');
                student.college = college._id;
                await student.save();
                console.log('   ✅ Student Linked Successfully!');
            } else {
                console.log('   ✅ Student already linked correctly.');
            }
        } else {
            console.log(`❌ Student NOT FOUND: ${studentEmail}`);
            // Don't create if not found, just report
        }

        console.log('\n--- SUCCESS ---');
        console.log(`Use this Login: ${adminEmail} / password123`);
        
        process.exit(0);

    } catch (e) {
        console.error('❌ FATAL ERROR:', e);
        process.exit(1);
    }
};

fixAtriaData();
