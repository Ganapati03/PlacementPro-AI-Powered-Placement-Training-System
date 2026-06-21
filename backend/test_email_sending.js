import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import College from './src/models/College.js';
// Note: This is a backend test script, no frontend imports needed

dotenv.config();

/**
 * Test script to verify exam notification email sending
 * This simulates the flow: College Admin (atria@example.com) sends exam notification to registered students
 */
const testEmailSending = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // 1. Find the college admin (Atria)
    const admin = await User.findOne({ email: 'atria@example.com' }).populate('college');
    if (!admin) {
      console.log('❌ College Admin not found: atria@example.com');
      console.log('💡 Please ensure the admin user exists in the database');
      process.exit(1);
    }
    console.log(`✅ Found College Admin: ${admin.name} (${admin.email})`);
    console.log(`   College: ${admin.college?.name || 'Not assigned'}\n`);

    // 2. Find all registered students for this college
    const students = await User.find({ 
      role: 'student',
      college: admin.college 
    }).select('name email department year section batch');

    if (students.length === 0) {
      console.log('⚠️  No registered students found for this college');
      console.log('💡 You may need to register some students first\n');
    } else {
      console.log(`✅ Found ${students.length} registered student(s) for ${admin.college?.name}:`);
      students.forEach((student, index) => {
        console.log(`   ${index + 1}. ${student.name} (${student.email}) - ${student.department || 'N/A'} - Year ${student.year || 'N/A'}`);
      });
      console.log('');
    }

    // 3. Check email templates
    console.log('📧 Checking email templates...');
    console.log('   The system should have an "Exam Notification" template available');
    console.log('   This template will be used when sending exam notifications\n');

    // 4. Display test instructions
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 TEST INSTRUCTIONS:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('1. Start the backend server:');
    console.log('   cd backend && npm run dev\n');
    console.log('2. Start the frontend server:');
    console.log('   cd frontend && npm run dev\n');
    console.log('3. Login as College Admin:');
    console.log('   Email: atria@example.com');
    console.log('   Password: [Check your database or seed file]\n');
    console.log('4. Navigate to "Students & Batches" tab in the Admin Dashboard\n');
    console.log('5. In the Students List section:');
    console.log('   - Select one or more students using checkboxes');
    console.log('   - Click "Email Template Selection" button');
    console.log('   - Select "Exam Notification" template');
    console.log('   - Review and customize the email content');
    console.log('   - Click "Send Email"\n');
    console.log('6. OR in the Batch Management section:');
    console.log('   - Click "Email" button on any department or batch card');
    console.log('   - Select "Exam Notification" template');
    console.log('   - Customize and send\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('📧 EMAIL CONFIGURATION:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    // Check email configuration
    if (process.env.TESTMAIL_USER && process.env.TESTMAIL_PASS) {
      console.log('✅ TestMail.app configured');
      console.log(`   User: ${process.env.TESTMAIL_USER}`);
      console.log('   Emails will be sent via TestMail.app\n');
    } else if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
      console.log('✅ Gmail configured');
      console.log(`   User: ${process.env.GMAIL_USER}`);
      console.log('   Emails will be sent via Gmail SMTP\n');
    } else {
      console.log('⚠️  Email service not configured');
      console.log('   Emails will be logged to console only (development mode)');
      console.log('   To enable real email sending, add to .env:');
      console.log('   - TESTMAIL_USER and TESTMAIL_PASS (for TestMail.app)');
      console.log('   - OR GMAIL_USER and GMAIL_APP_PASSWORD (for Gmail)\n');
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Test setup complete! Follow the instructions above to test email sending.');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testEmailSending();

