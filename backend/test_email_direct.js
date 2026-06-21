import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { sendEmail } from './src/utils/mail.js';
import { getTemplate } from './src/utils/emailTemplates.js';

dotenv.config();

/**
 * Direct email test script
 * Tests email sending functionality directly
 */
const testDirectEmail = async () => {
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 DIRECT EMAIL TEST');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Check email configuration
    const useTestMail = process.env.TESTMAIL_USER && process.env.TESTMAIL_PASS;
    const useGmail = process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD;

    console.log('📋 Email Configuration Check:');
    if (useTestMail) {
      console.log('   ✅ TestMail.app configured');
      console.log(`   User: ${process.env.TESTMAIL_USER}`);
    } else if (useGmail) {
      console.log('   ✅ Gmail configured');
      console.log(`   User: ${process.env.GMAIL_USER}`);
    } else {
      console.log('   ❌ No email service configured');
      console.log('   ⚠️  Emails will be logged to console only\n');
      console.log('   To configure email service, add to .env:');
      console.log('   - TESTMAIL_USER=your_namespace@inbox.testmail.app');
      console.log('   - TESTMAIL_PASS=your_password');
      console.log('   OR');
      console.log('   - GMAIL_USER=your_email@gmail.com');
      console.log('   - GMAIL_APP_PASSWORD=your_app_password\n');
    }
    console.log('');

    // Test email details
    const testRecipient = 'ganapathigouda379@gmail.com';
    const testSubject = 'Test Email - Exam Notification';
    const testMessage = 'This is a test email to verify email sending functionality.\n\nIf you receive this, the email system is working correctly!';

    // Generate HTML email
    const { html } = getTemplate('custom', { 
      subject: testSubject, 
      message: testMessage 
    });

    console.log('📤 Sending test email...');
    console.log(`   To: ${testRecipient}`);
    console.log(`   Subject: ${testSubject}`);
    console.log('');

    // Send email
    const result = await sendEmail(testRecipient, testSubject, html, []);

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ TEST COMPLETE');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (result.messageId && !result.messageId.startsWith('dev-')) {
      console.log('✅ Email sent successfully!');
      console.log(`   Message ID: ${result.messageId}`);
      console.log(`   Check inbox: ${testRecipient}`);
      console.log('   Note: Email may take a few minutes to arrive');
      console.log('   Check spam folder if not in inbox\n');
    } else {
      console.log('⚠️  Email was logged to console (development mode)');
      console.log('   Configure email service in .env to send real emails\n');
    }

    process.exit(0);
  } catch (error) {
    console.error('\n❌ TEST FAILED:');
    console.error('   Error:', error.message);
    console.error('');
    console.error('💡 Troubleshooting:');
    console.error('   1. Check .env file has correct email credentials');
    console.error('   2. For Gmail, use App Password (not regular password)');
    console.error('   3. Check internet connection');
    console.error('   4. Verify SMTP settings are correct');
    console.error('');
    process.exit(1);
  }
};

testDirectEmail();

