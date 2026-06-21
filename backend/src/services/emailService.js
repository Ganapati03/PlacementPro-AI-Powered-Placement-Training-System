import { sendEmail } from '../utils/mail.js';
import { getTemplate } from '../utils/emailTemplates.js';
import EmailLog from '../models/EmailLog.js';

/**
 * Process email template with dynamic placeholder replacement
 * @param {string} templateContent - The template content with placeholders
 * @param {Object} studentData - Student data for placeholder replacement
 * @param {string} examName - Optional exam name for exam_name placeholder
 * @returns {string} - Processed template content
 */
export const processTemplate = (templateContent, studentData = {}, examName = '') => {
    if (!templateContent) return templateContent;
    
    let processedContent = templateContent;
    
    // Helper function for safe placeholder replacement
    const replacePlaceholder = (content, placeholder, value) => {
        const regex = new RegExp(`{{${placeholder}}}`, 'g');
        return content.replace(regex, value || `{{${placeholder}}}`);
    };
    
    // Replace student-specific placeholders
    processedContent = replacePlaceholder(processedContent, 'student_name', studentData.name);
    processedContent = replacePlaceholder(processedContent, 'department', studentData.department);
    processedContent = replacePlaceholder(processedContent, 'batch', studentData.batch);
    
    // Replace global placeholders
    if (examName) {
        processedContent = replacePlaceholder(processedContent, 'exam_name', examName);
    }
    
    // Support legacy [Name] format for backward compatibility
    if (studentData.name) {
        processedContent = processedContent.replace(/\[Name\]/g, studentData.name);
    }
    
    return processedContent;
};

/**
 * Send personalized email to a single recipient
 * @param {string} recipientEmail - Recipient email address
 * @param {Object} studentData - Student data for personalization
 * @param {string} subject - Email subject template
 * @param {string} message - Email body template
 * @param {string} examName - Optional exam name
 * @param {string} type - Email type for HTML wrapper
 * @returns {Promise<Object>} - Result object with status and details
 */
export const sendPersonalizedEmail = async (recipientEmail, studentData, subject, message, examName = '', type = 'template') => {
    try {
        // Process subject and message with placeholders
        const finalSubject = processTemplate(subject, studentData, examName);
        const finalMessage = processTemplate(message, studentData, examName);
        
        // Generate HTML wrapper
        const { html } = getTemplate(type, { 
            subject: finalSubject, 
            message: finalMessage 
        });
        
        // Send email
        await sendEmail(recipientEmail, finalSubject, html, []);
        
        return {
            status: 'fulfilled',
            email: recipientEmail,
            studentName: studentData.name
        };
    } catch (error) {
        console.error(`Failed to send email to ${recipientEmail}:`, error.message);
        return {
            status: 'rejected',
            email: recipientEmail,
            studentName: studentData.name,
            reason: error.message
        };
    }
};

/**
 * Process bulk email sending with progress tracking
 * @param {Array} recipients - Array of recipient objects or email strings
 * @param {string} subject - Email subject template
 * @param {string} message - Email body template
 * @param {string} examName - Optional exam name
 * @param {string} type - Email type
 * @param {Function} progressCallback - Optional progress callback function
 * @returns {Promise<Object>} - Results summary
 */
export const processBulkEmail = async (recipients, subject, message, examName = '', type = 'template', progressCallback = null) => {
    const results = [];
    const totalRecipients = recipients.length;
    
    // Process emails in batches to avoid overwhelming the email service
    const batchSize = 10;
    const batches = [];
    
    for (let i = 0; i < recipients.length; i += batchSize) {
        batches.push(recipients.slice(i, i + batchSize));
    }
    
    let processedCount = 0;
    
    for (const batch of batches) {
        const batchPromises = batch.map(recipient => {
            let recipientEmail = recipient;
            let studentData = {};
            
            if (typeof recipient === 'object' && recipient.email) {
                recipientEmail = recipient.email;
                studentData = {
                    name: recipient.name,
                    department: recipient.department,
                    batch: recipient.batch
                };
            }
            
            return sendPersonalizedEmail(recipientEmail, studentData, subject, message, examName, type);
        });
        
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
        
        processedCount += batch.length;
        
        // Call progress callback if provided
        if (progressCallback) {
            progressCallback({
                processed: processedCount,
                total: totalRecipients,
                percentage: Math.round((processedCount / totalRecipients) * 100)
            });
        }
        
        // Small delay between batches to prevent rate limiting
        if (batches.indexOf(batch) < batches.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
    
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    const failCount = results.filter(r => r.status === 'rejected').length;
    
    return {
        results,
        summary: {
            total: totalRecipients,
            successful: successCount,
            failed: failCount,
            successRate: totalRecipients > 0 ? Math.round((successCount / totalRecipients) * 100) : 0
        }
    };
};

/**
 * Log email operation to database
 * @param {Object} logData - Email log data
 * @returns {Promise<Object>} - Created log entry
 */
export const logEmailOperation = async (logData) => {
    try {
        const emailLog = await EmailLog.create({
            sender: logData.sender,
            templateName: logData.templateName || 'Custom Email',
            subject: logData.subject,
            content: logData.content,
            recipientCount: logData.recipientCount,
            recipients: logData.recipients || [],
            templateId: logData.templateId,
            batchInfo: logData.batchInfo,
            status: logData.status || 'sent'
        });
        
        return emailLog;
    } catch (error) {
        console.error('Failed to log email operation:', error);
        throw error;
    }
};

/**
 * Validate email recipients for college admin access control
 * @param {Array} recipients - Array of recipient emails
 * @param {Object} adminUser - Admin user object
 * @param {Object} User - User model for database queries
 * @returns {Promise<Object>} - Validation result
 */
export const validateRecipientAccess = async (recipients, adminUser, User) => {
    if (adminUser.role !== 'college_admin') {
        return { valid: true, message: 'Super admin has access to all recipients' };
    }
    
    const recipientEmails = recipients.map(r => 
        typeof r === 'string' ? r : r.email
    ).filter(email => email);
    
    if (recipientEmails.length === 0) {
        return { valid: false, message: 'No valid email addresses found' };
    }
    
    // Check if any recipients belong to other colleges
    const studentsInOtherColleges = await User.find({
        email: { $in: recipientEmails },
        college: { $ne: adminUser.college }
    }).select('email college');
    
    if (studentsInOtherColleges.length > 0) {
        return {
            valid: false,
            message: 'Cannot send emails to students outside your college',
            invalidEmails: studentsInOtherColleges.map(s => s.email)
        };
    }
    
    return { valid: true, message: 'All recipients are valid' };
};

/**
 * Get email operation statistics for admin dashboard
 * @param {Object} adminUser - Admin user object
 * @param {Object} filters - Optional filters (dateRange, status, etc.)
 * @returns {Promise<Object>} - Email statistics
 */
export const getEmailStatistics = async (adminUser, filters = {}) => {
    let query = {};
    
    // Filter by sender for college admins
    if (adminUser.role === 'college_admin') {
        query.sender = adminUser._id;
    }
    
    // Apply date range filter if provided
    if (filters.dateRange) {
        query.createdAt = {
            $gte: new Date(filters.dateRange.start),
            $lte: new Date(filters.dateRange.end)
        };
    }
    
    // Apply status filter if provided
    if (filters.status) {
        query.status = filters.status;
    }
    
    try {
        const totalEmails = await EmailLog.countDocuments(query);
        const successfulEmails = await EmailLog.countDocuments({ ...query, status: 'sent' });
        const failedEmails = await EmailLog.countDocuments({ ...query, status: 'failed' });
        const partialEmails = await EmailLog.countDocuments({ ...query, status: 'partial' });
        
        // Get total recipients count
        const recipientStats = await EmailLog.aggregate([
            { $match: query },
            { $group: { _id: null, totalRecipients: { $sum: '$recipientCount' } } }
        ]);
        
        const totalRecipients = recipientStats.length > 0 ? recipientStats[0].totalRecipients : 0;
        
        return {
            totalEmails,
            successfulEmails,
            failedEmails,
            partialEmails,
            totalRecipients,
            successRate: totalEmails > 0 ? Math.round((successfulEmails / totalEmails) * 100) : 0
        };
    } catch (error) {
        console.error('Failed to get email statistics:', error);
        throw error;
    }
};