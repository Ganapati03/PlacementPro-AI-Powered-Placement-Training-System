import asyncHandler from 'express-async-handler';
import { sendEmail } from '../utils/mail.js';

import { getTemplate } from '../utils/emailTemplates.js';


// @desc    Send a notification email (Generic)
// @route   POST /api/notify/send
// @access  Private
// Body: { type, email, ...data }
export const sendNotification = asyncHandler(async (req, res) => {
    const { type, email, ...data } = req.body;

    if (!email || !type) {
        res.status(400);
        throw new Error('Email and Type are required');
    }

    const { subject, html } = getTemplate(type, data);
    
    // Handle attachments for certificate
    let attachments = [];
    if (type === 'certificate' && data.attachmentPath) {
        attachments.push({
            filename: 'Certificate.pdf',
            path: data.attachmentPath // Ensure this path is accessible
        });
    }

    await sendEmail(email, subject, html, attachments);

    res.status(200).json({ success: true, message: `Email sent to ${email}` });
});

// @desc    Send bulk emails to multiple recipients
// @route   POST /api/notify/send-bulk
// @access  Private
// Body: { recipients: [], subject, message, type }
import EmailLog from '../models/EmailLog.js';

// ... (sendNotification remains mostly same, maybe add logging there too if needed)

// @desc    Send bulk emails to multiple recipients with optional dynamic data
// @route   POST /api/notify/send-bulk
// @access  Private
// Body: { recipients: [string | { email, name, department, batch }], subject, message, type, examName }
export const sendBulkEmail = asyncHandler(async (req, res) => {
    const fs = await import('fs');
    const logFile = 'debug_email_controller.log';
    const log = (msg) => fs.appendFileSync(logFile, `${new Date().toISOString()} - ${msg}\n`);

    log('--- New Request to sendBulkEmail ---');
    log(`User: ${req.user ? req.user._id : 'No User'} (${req.user ? req.user.role : 'Unknown Role'})`);
    log(`Body: ${JSON.stringify(req.body)}`);

    const { recipients, subject, message, type = 'custom', examName } = req.body;

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
        res.status(400);
        throw new Error('Recipients array is required');
    }

    if (!subject || !message) {
        res.status(400);
        throw new Error('Subject and message are required');
    }

    const emailPromises = recipients.map(recipient => {
        let toEmail = recipient;
        let personalizationData = {};

        if (typeof recipient === 'object' && recipient.email) {
            toEmail = recipient.email;
            personalizationData = recipient;
        }

        // 1. Prepare Content (Substitute variables)
        let finalSubject = subject;
        let finalMessage = message;

        // Helper for replacement
        const replace = (text, key, value) => text.replace(new RegExp(`{{${key}}}`, 'g'), value || '');

        if (typeof recipient === 'object') {
             finalSubject = replace(finalSubject, 'student_name', personalizationData.name);
             finalSubject = replace(finalSubject, 'department', personalizationData.department);
             finalSubject = replace(finalSubject, 'batch', personalizationData.batch);
             
             finalMessage = replace(finalMessage, 'student_name', personalizationData.name);
             finalMessage = replace(finalMessage, 'department', personalizationData.department);
             finalMessage = replace(finalMessage, 'batch', personalizationData.batch);
        }
        
        // Global variables (like exam_name passed in body)
        if (examName) {
            finalSubject = replace(finalSubject, 'exam_name', examName);
            finalMessage = replace(finalMessage, 'exam_name', examName);
        }
        
        // Also support [Name] for legacy/simple usage
        if (personalizationData.name) {
             finalMessage = finalMessage.replace(/\[Name\]/g, personalizationData.name);
        }

        // 2. Generate HTML Wrapper
        const { html } = getTemplate(type, { subject: finalSubject, message: finalMessage });

        // 3. Send
        return sendEmail(toEmail, finalSubject, html, [])
            .then(() => ({ status: 'fulfilled', email: toEmail }))
            .catch(err => ({ status: 'rejected', email: toEmail, reason: err.message }));
    });

    const results = await Promise.all(emailPromises);
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    const failCount = results.filter(r => r.status === 'rejected').length;

    // Log the results
    console.log(`📧 Bulk Email Results: ${successCount} successful, ${failCount} failed`);

    // Save to Database Log
    try {
        await EmailLog.create({
            sender: req.user?._id, // Assuming protected route adds user
            templateName: type === 'custom' ? 'Custom Email' : type,
            subject: subject, // Log original subject
            content: message, // Log original content
            recipientCount: recipients.length,
            recipients: results.map(r => ({
                email: r.email,
                status: r.status === 'fulfilled' ? 'sent' : 'failed',
                error: r.reason
            })),
            status: failCount === 0 ? 'sent' : successCount === 0 ? 'failed' : 'partial'
        });
    } catch (logError) {
        console.error("Failed to save email log:", logError);
        // Don't fail the request just because logging failed
    }
    
    if (successCount === 0 && failCount > 0) {
        res.status(500);
        throw new Error('All emails failed to send. Check server logs.');
    }

    res.status(200).json({ 
        success: true, 
        message: `Emails processed: ${successCount} sent, ${failCount} failed.`,
        details: { successCount, failCount }
    });
});

// Specific helper controllers if needed for internal calls, 
// otherwise the generic endpoint handles external triggers.
