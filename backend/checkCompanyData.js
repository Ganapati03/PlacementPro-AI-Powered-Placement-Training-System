import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import Job from './src/models/Job.js';
import Application from './src/models/Application.js';
import User from './src/models/User.js';

dotenv.config();

const checkCompanyData = async () => {
  try {
    await connectDB();
    
    console.log('=== JOBS ===');
    const jobs = await Job.find({});
    console.log(`Total jobs: ${jobs.length}`);
    jobs.forEach(job => {
      console.log(`- ${job.role} at ${job.company} (ID: ${job._id}, Company ID: ${job.companyId})`);
    });

    console.log('\n=== APPLICATIONS ===');
    const applications = await Application.find({});
    console.log(`Total applications: ${applications.length}`);
    applications.forEach(app => {
      console.log(`- Student ${app.student} for job ${app.job}, status: ${app.status}`);
    });

    console.log('\n=== COMPANY ADMINS ===');
    const companyAdmins = await User.find({ role: 'company_admin' });
    console.log(`Total company admins: ${companyAdmins.length}`);
    companyAdmins.forEach(user => {
      console.log(`- ${user.name} (${user.email}), company: ${user.company}, user company ID: ${user.company}`);
    });

    console.log('\n=== STUDENTS ===');
    const students = await User.find({ role: 'student' });
    console.log(`Total students: ${students.length}`);
    students.forEach(user => {
      console.log(`- ${user.name} (${user.email}), college: ${user.college}`);
    });

    process.exit();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkCompanyData();