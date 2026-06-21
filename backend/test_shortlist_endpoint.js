
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import axios from 'axios';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import Company from './src/models/Company.js';
import Job from './src/models/Job.js';
import Application from './src/models/Application.js';

dotenv.config();

const API_URL = 'http://localhost:5000/api';

async function testShortlistEndpoint() {
    console.log("Starting Targeted Shortlist API Test...");
    
    await connectDB();
    
    const suffix = Date.now();
    
    // 1. Create Data
    // Company
    const company = await Company.create({
        name: `Shortlist Test Co ${suffix}`,
        email: `sl_company${suffix}@test.com`,
        description: "Test",
    });
    
    // Company Admin
    const companyAdmin = await User.create({
        name: `SL Admin ${suffix}`,
        email: `sl_admin${suffix}@test.com`,
        password: 'password123',
        role: 'company_admin',
        company: company._id
    });
    
    // Student
    const student = await User.create({
        name: `SL Student ${suffix}`,
        email: `sl_student${suffix}@test.com`,
        password: 'password123',
        role: 'student'
    });
    
    
    // Job
    const job = await Job.create({
        companyId: company._id,
        company: company.name,
        role: `Dev Role ${suffix}`,
        description: 'Test',
        salary: '20LPA',
        type: 'Full-time',
        skills: ['Node'],
        posted: Date.now()
    });
    
    console.log(`Created Job: ${job._id} for Company: ${company._id}`);
    
    // 2. Login
    let token;
    try {
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
             email: companyAdmin.email,
             password: 'password123'
        });
        token = loginRes.data.token;
        console.log("Admin Login Successful");
    } catch(e) {
        console.error("Login Failed:", e.message);
        process.exit(1);
    }
    
    // 3. Create Application (Initial State: Applied)
    // We want to test Shortlisting an EXISTING application vs NEW application
    // Let's create an existing one first to mirror common flow
    await Application.create({
        job: job._id,
        student: student._id,
        status: 'applied'
    });
    console.log("Initial Application Created with status: 'applied'");
    
    // 4. Call Shortlist API
    try {
        console.log("Calling /company/shortlist endpoint...");
        const res = await axios.post(`${API_URL}/company/shortlist`, {
            studentId: student._id,
            jobId: job._id
        }, { 
            headers: { Authorization: `Bearer ${token}` } 
        });
        
        console.log("API Response Status:", res.status);
        console.log("API Response Data:", res.data);
        
        // 5. Verify Database State
        const finalApp = await Application.findOne({ student: student._id, job: job._id });
        console.log("Final Application Status in DB:", finalApp.status);
        
        if (finalApp.status === 'shortlisted') {
            console.log("✅ TEST PASSED: Status updated to 'shortlisted'");
        } else {
             console.log("❌ TEST FAILED: Status is " + finalApp.status);
        }

    } catch (e) {
        console.error("API Call Failed:", e.response?.data || e.message);
    }
    
    // Cleanup
    await User.findByIdAndDelete(companyAdmin._id);
    await User.findByIdAndDelete(student._id);
    await Company.findByIdAndDelete(company._id);
    await Job.findByIdAndDelete(job._id);
    await Application.deleteMany({ job: job._id });
    
    console.log("Cleanup Done.");
    process.exit(0);
}

testShortlistEndpoint();
