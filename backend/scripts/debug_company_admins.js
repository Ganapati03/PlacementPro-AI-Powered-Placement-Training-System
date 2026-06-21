
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Company from '../src/models/Company.js';

dotenv.config();

const checkAdmins = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const admins = await User.find({ role: 'company_admin' }).populate('company');
        
        console.log('\n--- Company Admins Audit ---');
        console.log(`Found ${admins.length} admins.`);
        
        admins.forEach(admin => {
            console.log(`\nUser: ${admin.name} (${admin.email})`);
            console.log(`ID: ${admin._id}`);
            if (admin.company) {
                 if (admin.company.name) {
                     console.log(`✅ Linked to Company: ${admin.company.name} (ID: ${admin.company._id})`);
                 } else {
                     console.log(`⚠️  Linked to Missing/Empty Company Doc (ID: ${admin.company})`);
                 }
            } else {
                console.log(`❌ NO COMPANY LINKED (admin.company is null/undefined)`);
            }
        });
        
        console.log('\n----------------------------');
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkAdmins();
