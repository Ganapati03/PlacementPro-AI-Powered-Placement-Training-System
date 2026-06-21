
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

async function runVerification() {
    console.log("Starting Verification for Company Admin Logic...");
    
    // 1. Connect to DB to manage test data directly first
    await connectDB();
    
    // 2. Setup Test Data
    const suffix = Date.now();
    
    // Create Company
    const company = await Company.create({
        name: `Test Company ${suffix}`,
        email: `company${suffix}@test.com`,
        description: "Test",
        location: "Remote",
        industry: "Tech",
        website: "https://test.com"
    });
    
    // Create Company Admin
    const companyAdmin = await User.create({
        name: `Comp Admin ${suffix}`,
        email: `admin${suffix}@company.com`,
        password: 'password123',
        role: 'company_admin',
        company: company._id
    });
    
    // Create Student
    const student = await User.create({
        name: `Student ${suffix}`,
        email: `student${suffix}@test.com`,
        password: 'password123',
        role: 'student',
        college: new mongoose.Types.ObjectId() // Random fake college
    });
    
    console.log("Test Data Created:", {
        company: company.name,
        admin: companyAdmin.email,
        student: student.email
    });
    
    // 3. Login to get Tokens
    let adminToken, studentToken;
    try {
        const adminLogin = await axios.post(`${API_URL}/auth/login`, {
             email: companyAdmin.email,
             password: 'password123'
        });
        adminToken = adminLogin.data.token;
        
        const studentLogin = await axios.post(`${API_URL}/auth/login`, {
             email: student.email,
             password: 'password123'
        });
        studentToken = studentLogin.data.token;
        console.log("Login Successful.");
    } catch (e) {
        console.error("Login Failed:", e.response?.data || e.message);
        process.exit(1);
    }
    
    // 4. Create Job (as Admin)
    let jobId;
    try {
        const job = await axios.post(`${API_URL}/company/jobs`, {
            role: `Test Role ${suffix}`,
            description: "Test Desc",
            skills: ["Java", "React"],
            location: "Remote",
            type: "Full-time",
            salary: "10 LPA"
        }, { headers: { Authorization: `Bearer ${adminToken}` } });
        jobId = job.data._id;
        console.log("Job Created:", jobId);
    } catch (e) {
        console.error("Job Creation Failed:", e.response?.data || e.message);
        process.exit(1);
    }
    
    // 5. Apply for Job (as Student)
    let applicationId;
    try {
        const app = await axios.post(`${API_URL}/jobs/${jobId}/apply`, {}, { 
            headers: { Authorization: `Bearer ${studentToken}` } 
        });
        applicationId = app.data._id;
        console.log("Application Created:", applicationId);
    } catch (e) {
        console.error("Application Failed:", e.response?.data || e.message);
        process.exit(1);
    }
    
    // 6. Test Shortlist (Headhunt logic - bypassing application or updating it?)
    // The frontend logic we fixed calls /company/shortlist with { studentId, jobId }
    try {
        console.log("Testing Shortlist Endpoint...");
        const res = await axios.post(`${API_URL}/company/shortlist`, {
            studentId: student._id,
            jobId: jobId
        }, { headers: { Authorization: `Bearer ${adminToken}` } });
        
        console.log("Shortlist Response:", res.data.status);
        if (res.data.status === 'shortlisted') {
            console.log("✅ Shortlist Logic Verified (Status updated to shortlisted)");
        } else {
             console.error("❌ Shortlist Logic Failed. Status is:", res.data.status);
        }
    } catch (e) {
         console.error("Shortlist Call Failed:", e.response?.data || e.message);
    }
    
    // 7. Test Application Status Update (Reject) - The main fix
    try {
        console.log("Testing Status Update Endpoint (Reject)...");
        // We simulate the call the frontend now makes: api.put(`/company/applications/${applicationId}`, ...);
        // We first need to get the application again or assume ID is same (it should be same or created new if via shortlist)
        // Since we Shortlisted via headhunt, it updates the existing application or creates new one. 
        // Let's query the application ID from DB to be sure which one it is.
        const updatedApp = await Application.findOne({ student: student._id, job: jobId });
        
        const res = await axios.put(`${API_URL}/company/applications/${updatedApp._id}`, {
            status: 'rejected'
        }, { headers: { Authorization: `Bearer ${adminToken}` } });
        
         console.log("Status Update Response:", res.data.status);
        if (res.data.status === 'rejected') {
            console.log("✅ Application Status Update Verified (Status updated to rejected)");
        } else {
             console.error("❌ Application Status Update Failed. Status is:", res.data.status);
        }
    } catch (e) {
        console.error("Status Update Call Failed:", e.response?.data || e.message);
    }
    
    // Cleanup
    console.log("Cleaning up test data...");
    await User.findByIdAndDelete(companyAdmin._id);
    await User.findByIdAndDelete(student._id);
    await Company.findByIdAndDelete(company._id);
    await Job.findByIdAndDelete(jobId);
    await Application.deleteMany({ student: student._id });
    
    console.log("Verification Complete.");
    process.exit(0);
}

runVerification();
