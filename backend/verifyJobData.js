
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Job from './src/models/Job.js';
import User from './src/models/User.js';
import Company from './src/models/Company.js';
import connectDB from './src/config/db.js';

dotenv.config();

const verifyData = async () => {
  try {
    await connectDB();
    console.log('MongoDB Connected to:', mongoose.connection.name);
    
    // List all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));

    const jobCount = await Job.countDocuments();
    const userCount = await User.countDocuments();
    const companyCount = await Company.countDocuments();
    
    console.log(`Counts -> Jobs: ${jobCount}, Users: ${userCount}, Companies: ${companyCount}`);

    const latestJob = await Job.findOne().sort({ posted: -1 });
    const companyAdmin = await User.findOne({ role: 'company_admin' });
    
    console.log(`Job Found: ${!!latestJob}`);
    console.log(`Admin Found: ${!!companyAdmin}`);

    if (latestJob && companyAdmin) {
         const match = latestJob.companyId && companyAdmin.company && 
                      latestJob.companyId.toString() === companyAdmin.company.toString();
         console.log(`MATCH: ${match}`);
         console.log(`Job Comp: ${latestJob.companyId}`);
         console.log(`User Comp: ${companyAdmin.company}`);
    } else {
        console.log("Missing data");
    }
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

verifyData();
