import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Determine which email service to use
const useTestMail = process.env.TESTMAIL_USER && process.env.TESTMAIL_PASS;
const useGmail = process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD;

let transporter;

if (useTestMail) {
  // TestMail.app configuration
  // Note: TestMail uses namespace.tag@inbox.testmail.app format
  transporter = nodemailer.createTransport({
    host: 'smtp.testmail.app',
    port: 587,
    secure: false,
    auth: {
      user: process.env.TESTMAIL_USER,
      pass: process.env.TESTMAIL_PASS
    }
  });
  console.log("Using TestMail.app SMTP");
} else if (useGmail) {
  // Gmail fallback configuration
  transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD // Use App Password, not regular password
    }
  });
  console.log("Using Gmail SMTP");
} else {
  // Development mode - log emails to console
  transporter = nodemailer.createTransport({
    streamTransport: true,
    newline: 'unix',
    buffer: true
  });
  console.log("⚠️  Email service not configured. Emails will be logged to console only.");
}

// Verify connection configuration (skip for stream transport)
if (!transporter.options.streamTransport) {
  transporter.verify(function (error, success) {
    if (error) {
      console.log("❌ Email Server Error: ", error.message);
      console.log("💡 Tip: Check your .env file for TESTMAIL_USER/TESTMAIL_PASS or GMAIL_USER/GMAIL_APP_PASSWORD");
    } else {
      console.log("✅ Email Server is ready to send messages");
    }
  });
}

/**
 * Send an email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML content
 * @param {Array} attachments - Array of attachment objects { filename, path/content }
 * @param {string} fromOverride - Optional sender email to override default
 */
export const sendEmail = async (to, subject, html, attachments = [], fromOverride = null) => {
  try {
    const defaultFrom = process.env.TESTMAIL_USER || process.env.GMAIL_USER || 'noreply@placement.app';
    const finalFrom = fromOverride || defaultFrom;
    
    console.log(`📧 Sending email to ${to} with subject: ${subject}`);

    // Log configuration details for debugging
    if (transporter.options.streamTransport) {
      console.log('⚠️  EMAIL SERVICE IN DEVELOPMENT MODE - Emails will NOT be sent!');
      console.log('📧 Email Preview (Development Mode):');
      console.log('From:', finalFrom);
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('HTML Content Preview:', html.substring(0, 300) + '...');
      console.log('---');
      
      return {
        messageId: `dev-${Date.now()}@localhost`,
        accepted: [to],
        rejected: [],
        response: '250 Email logged to console (development mode)'
      };
    }
    
    // Check if email service is properly configured
    const hasTestMail = process.env.TESTMAIL_USER && process.env.TESTMAIL_PASS;
    const hasGmail = process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD;
    
    if (!hasTestMail && !hasGmail) {
      throw new Error('Email service not configured. Please set TESTMAIL_USER/TESTMAIL_PASS or GMAIL_USER/GMAIL_APP_PASSWORD in .env file');
    }
    
    console.log(`📤 Using email service: ${hasTestMail ? 'TestMail.app' : 'Gmail'}`);
    console.log(`📤 From: ${finalFrom}`);
    
    const info = await transporter.sendMail({
      from: `"AI Placement Platform" <${finalFrom}>`,
      to, 
      subject, 
      html, 
      attachments 
    });

    console.log("✅ Message sent successfully!");
    console.log("   Message ID:", info.messageId);
    console.log("   Accepted:", info.accepted);
    if (info.rejected && info.rejected.length > 0) {
      console.log("   Rejected:", info.rejected);
    }
    console.log("   Response:", info.response);
    
    return info;
  } catch (error) {
    console.error("❌ Error sending email:");
    console.error("   To:", to);
    console.error("   Subject:", subject);
    console.error("   Error Message:", error.message);
    // ... existing error handlers ...
    throw new Error('Email sending failed: ' + error.message);
  }
};
