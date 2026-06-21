import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import Application from './src/models/Application.js';

dotenv.config();

async function checkShortlisted() {
    await connectDB();
    
    console.log("Checking shortlisted applications in database...\n");
    
    const shortlisted = await Application.find({ 
        status: { $in: ['shortlisted', 'interview_scheduled', 'selected'] } 
    })
    .populate('student', 'name email')
    .populate('job', 'role company companyId');
    
    console.log(`Found ${shortlisted.length} shortlisted applications:\n`);
    
    shortlisted.forEach((app, index) => {
        console.log(`${index + 1}. Student: ${app.student?.name || 'N/A'}`);
        console.log(`   Job: ${app.job?.role || 'N/A'} at ${app.job?.company || 'N/A'}`);
        console.log(`   Status: ${app.status}`);
        console.log(`   Company ID: ${app.job?.companyId}`);
        console.log('');
    });
    
    process.exit(0);
}

checkShortlisted();
