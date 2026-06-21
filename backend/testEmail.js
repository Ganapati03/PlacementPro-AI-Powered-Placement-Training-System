
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import EmailTemplate from './src/models/EmailTemplate.js';
import { sendEmail } from './src/utils/mail.js';
import { getTemplate } from './src/utils/emailTemplates.js';

dotenv.config();

const testEmailSending = async () => {
  try {
    // 1. Connect to Database
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
    console.log('✅ MongoDB Connected');

    // 2. Fetch a specific template
    const templateName = 'internship'; // Using the one the user mentioned
    console.log(`📋 Fetching template: "${templateName}"...`);
    
    // Find case-insensitive
    const template = await EmailTemplate.findOne({ 
      name: { $regex: new RegExp(`^${templateName}$`, 'i') } 
    });

    if (!template) {
      console.error(`❌ Template "${templateName}" not found in DB!`);
      // List all templates to be helpful
      const allTemplates = await EmailTemplate.find({}, 'name');
      console.log('Available templates:', allTemplates.map(t => t.name));
      process.exit(1);
    }

    console.log('✅ Template found:', {
      id: template._id,
      name: template.name,
      subject: template.subject,
      bodyLength: template.body.length
    });

    // 3. Prepare Email Content
    // Mimic the logic from emailController.js
    const recipientEmail = 'atria@example.com'; // Testing with requested email
    const studentName = 'Test Student';
    
    // Replace placeholders if any (simple approach for test)
    let finalSubject = template.subject;
    let finalMessage = template.body;

    // Basic replacement for [Name] or similar common patterns
    finalMessage = finalMessage.replace(/\[Name\]/g, studentName);
    finalMessage = finalMessage.replace(/{{student_name}}/g, studentName);

    console.log('📝 Prepared Email Content:');
    console.log('Subject:', finalSubject);
    console.log('To:', recipientEmail);
    // console.log('Body:', finalMessage); 

    // Wrap in HTML template
    const { html } = getTemplate('custom', { subject: finalSubject, message: finalMessage });

    // 4. Send Email
    console.log('📧 Sending email...');
    await sendEmail(recipientEmail, finalSubject, html, []);
    
    console.log(`✅ Email successfully sent to ${recipientEmail}`);
    console.log('🚀 Test Passed: Email sending logic + Template fetching works on backend.');

    process.exit(0);

  } catch (error) {
    console.error('❌ Email Sending Test Failed:', error);
    process.exit(1);
  }
};

testEmailSending();
