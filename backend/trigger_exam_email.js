
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { sendEmail } from './src/utils/mail.js';
import EmailTemplate from './src/models/EmailTemplate.js';
import User from './src/models/User.js';

dotenv.config();

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to DB');

        // 1. Fetch Student
        const studentEmail = 'ganapathigouda379@gmail.com';
        const student = await User.findOne({ email: studentEmail });
        
        if (!student) {
            console.error('❌ Student not found in DB:', studentEmail);
            // Fallback for testing if user doesn't exist in DB but has email
            return;
        }
        console.log('✅ Student found:', student.name);

        // 2. Fetch Template
        const templateName = 'Exam Notification';
        const template = await EmailTemplate.findOne({ name: templateName });
        
        if (!template) {
            console.error('❌ Template not found:', templateName);
            return;
        }
        console.log('✅ Template found:', template.subject);

        // 3. Prepare Data
        const recipients = [{
            email: student.email,
            name: student.name,
            department: student.department || 'CSE', // Fallback
            batch: student.batch || '2024' // Fallback
        }];
        
        // 4. Simulate Backend Substitution Logic (from emailController.js)
        // Note: The UI actually sends the *expanded* content if it's 'custom', or raw if it's by type.
        // But the current implementation of `sendBulkEmail` handles substitution server-side if arrays are objects.
        
        let finalSubject = template.subject;
        let finalMessage = template.body;
        
        const recipient = recipients[0];
        
        // Replace variables
        const replace = (text, key, value) => text.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
        
        finalSubject = replace(finalSubject, 'student_name', recipient.name);
        finalSubject = replace(finalSubject, 'department', recipient.department);
        finalSubject = replace(finalSubject, 'batch', recipient.batch);
        
        // Fill placeholder data for specific exam details (simulating admin input)
        finalMessage = replace(finalMessage, 'student_name', recipient.name);
        finalMessage = replace(finalMessage, 'batch', recipient.batch);
        
        // Mock Exam Details
        finalMessage = finalMessage.replace('[Subject Name]', 'Artificial Intelligence');
        finalMessage = finalMessage.replace('[Date]', '10th Jan 2026');
        finalMessage = finalMessage.replace('[Time]', '10:00 AM');
        finalMessage = finalMessage.replace('[Duration]', '2 Hours');

        console.log('--- Email Preview ---');
        console.log('To:', recipient.email);
        console.log('Subject:', finalSubject);
        console.log('Body:', finalMessage);
        console.log('---------------------');

        // 5. Send
        console.log('📧 Sending email...');
        await sendEmail(recipient.email, finalSubject, `<div style="white-space: pre-wrap;">${finalMessage}</div>`);
        
        console.log('✅ Email sent successfully!');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

test();
