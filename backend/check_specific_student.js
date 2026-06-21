
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

// Fix for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const student = await mongoose.connection.db.collection('users').findOne({ email: 'ganapathigouda379@gmail.com' });
        console.log('Student found:', student);

        const template = await mongoose.connection.db.collection('emailtemplates').findOne({ name: 'Exam Notification' });
        console.log('Template found:', template);
        
        if (!student) {
             // Create a temp student if not exists for testing purposes?
             // No, user specifically said "his name email id is...", implying it exists or I should treat it as such.
             console.log("Student checking failed - not found");
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

check();
