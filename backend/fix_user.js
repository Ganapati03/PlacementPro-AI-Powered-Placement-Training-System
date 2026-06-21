
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';

dotenv.config();

const fixUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const user = await User.findOne({ email: 'ganapathigouda379@gmail.com' });
        const college = await College.findOne({ name: 'AIT' });

        if (user && college) {
            console.log(`Found User: ${user.name}`);
            
            // Use updateOne to perform a direct DB update
            const res = await User.updateOne(
                { _id: user._id },
                { 
                    $set: { 
                        college: college._id,
                        department: 'CSE',
                        year: '4',
                        isVerified: true
                    } 
                }
            );
            
            console.log('Update Result:', res);
        } else {
            console.log('User or College not found');
        }
        process.exit();
    } catch (e) {
        console.error('FULL ERROR:', e); // Ensure we see it
        process.exit(1);
    }
};

fixUser();
