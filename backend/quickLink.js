
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';

dotenv.config();

const quickLink = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
        console.log('DB Connected');

        // 1. Get College
        let college = await College.findOne({ name: /Atria/i });
        if (!college) {
             college = await College.create({ name: 'Atria Institute of Technology', location: 'Bangalore' });
             console.log('Created College:', college._id);
        } else {
            console.log('Found College:', college._id);
        }

        // 2. Get Student
        const email = 'ganapathigouda592@gmail.com';
        const student = await User.findOne({ email });

        if (!student) {
            console.log('Student not found!');
            process.exit(1);
        }
        console.log('Found Student:', student._id);

        // 3. Update Link
        student.college = college._id;
        
        // Fix potential missing password for Google Auth users
        if (!student.password) {
            console.log('⚠️ Password missing (Google Auth?), setting placeholder...');
            student.password = 'google_auth_user_' + Date.now(); 
        }

        try {
            await student.save({ validateBeforeSave: false }); // FORCE SAVE if validation is the issue
            console.log('SUCCESS: Student Linked to Atria! (Validation Skipped)');
        } catch (saveErr) {
            console.log('SAVE ERROR MESSAGE:', saveErr.message);
            if (saveErr.errors) {
                 console.log('VALIDATION ERRORS:', Object.keys(saveErr.errors));
            }
        }

        process.exit(0);
    } catch (e) {
        console.log('MAIN ERROR:', e);
        process.exit(1);
    }
};

quickLink();
