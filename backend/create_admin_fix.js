import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const email = 'ait@gmail.com';
    const password = '123456';
    const collegeName = 'Aditya Institute of Technology';

    let user = await User.findOne({ email });

    if (user) {
      console.log('User exists. Updating password...');
      user.password = password;
      user.role = 'college_admin'; // Ensure role is correct
      await user.save();
      console.log('User updated successfully');
    } else {
      console.log('User does not exist. Creating...');

      // Ensure college exists
      let college = await College.findOne({ name: collegeName });
      if (!college) {
          console.log('Creating new College...');
          college = await College.create({
              name: collegeName,
              location: 'Coimbatore',
              website: 'www.ait.edu'
          });
      }

      await User.create({
        name: 'AIT Admin',
        email,
        password,
        role: 'college_admin',
        college: college._id
      });
      console.log('User created successfully');
    }

    process.exit();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

createAdmin();
