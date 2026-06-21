import asyncHandler from 'express-async-handler';
import Job from '../models/Job.js';
import User from '../models/User.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';

import Notification from '../models/Notification.js';

// @desc Get Company Dashboard Stats
// @route GET /api/company/stats
// @access Private (Company Admin)
const getCompanyStats = asyncHandler(async (req, res) => {
    const companyId = req.user.company;
    console.log(`[DEBUG] getCompanyStats User: ${req.user._id} Role: ${req.user.role} CompanyId: ${companyId}`);
    
    if (!companyId) {
        console.error(`[DEBUG] User has NO company ID linked!`);
        res.status(400);
        throw new Error('User not associated with a company');
    }

    const activeJobs = await Job.countDocuments({ companyId });
    
    const company = await Company.findById(companyId);
    
    // Get jobs by this company
    const jobs = await Job.find({ companyId }).select('_id');
    const jobIds = jobs.map(j => j._id);
    
    const totalApplications = await Application.countDocuments({ job: { $in: jobIds } });

    res.json({ activeJobs, totalApplications, companyName: company ? company.name : 'Unknown Company' });
});

// @desc Post a new Job
// @route POST /api/company/jobs
// @access Private (Company Admin)
const postJob = asyncHandler(async (req, res) => {
    const { role, description, skills, location, type, salary, eligibleColleges, requirements } = req.body;
    
    const companyDoc = await Company.findById(req.user.company);
    if (!companyDoc) {
        res.status(404);
        throw new Error('Company not found');
    }

    const job = await Job.create({
        companyId: req.user.company,
        company: companyDoc.name,
        role,
        description,
        skills,
        location: location || companyDoc.location,
        type,
        salary,
        requirements,
        logo: companyDoc.logo, 
        eligibleColleges: eligibleColleges || [],
        posted: Date.now()
    });

    // Create Notification for relevant students
    if (eligibleColleges && eligibleColleges.length > 0) {
        for (const collegeId of eligibleColleges) {
             await Notification.create({
                 collegeId: collegeId,
                 title: `New Job Posted: ${role}`,
                 message: `${companyDoc.name} is hiring for ${role}. Apply now!`,
                 type: 'info'
             });
        }
    } else {
        // Global notification if no specific colleges
        await Notification.create({
            title: `New Job Posted: ${role}`,
            message: `${companyDoc.name} is hiring for ${role}. Apply now!`,
            type: 'info'
        });
    }
    
    res.status(201).json(job);
});

// @desc Get applicants for company jobs
// @route GET /api/company/applicants
// @access Private (Company Admin)
const getCompanyApplicants = asyncHandler(async (req, res) => {
    // Find all jobs by this company
    const jobs = await Job.find({ companyId: req.user.company }).select('_id');
    const jobIds = jobs.map(j => j._id);
    
    const applications = await Application.find({ job: { $in: jobIds } })
        .populate('student', 'name email resume resumeScore codingScore aptitudeScore department year college')
        .populate('job', 'role');
        
    res.json(applications);
});

// @desc Search Students (Candidate Search)
// @route GET /api/company/students
// @access Private (Company Admin) - Read-only access across all colleges
const searchStudents = asyncHandler(async (req, res) => {
   const { skills, minCodingScore, minAptitudeScore, minATSScore, department, college, year, batch } = req.query;
   
   // Build query
   let query = { role: 'student' };
   
   if (department && department !== 'all') {
     // Support multiple department formats
     const deptRegex = new RegExp(department, 'i');
     query.department = deptRegex;
   }
   
   if (college && college !== 'all') {
     // Support both ObjectId and college name
     const mongoose = await import('mongoose');
     if (mongoose.default.Types.ObjectId.isValid(college)) {
       query.college = new mongoose.default.Types.ObjectId(college);
     } else {
       // If it's a name, we'll need to find college by name first
       const College = await import('../models/College.js').then(m => m.default);
       const collegeDoc = await College.findOne({ name: new RegExp(college, 'i') });
       if (collegeDoc) {
         query.college = collegeDoc._id;
       }
     }
   }
   
   if (year && year !== 'all') {
     query.year = year.toString();
   }
   
   if (batch && batch !== 'all') {
     query.batch = batch;
   }
   
   // Fetch students with basic filters
   let students = await User.find(query)
     .populate('college', 'name')
     .select('name email department college year skills codingScore aptitudeScore resume resumeScore profilePicture bio');
   
   // Filter by skills (case-insensitive partial match)
   if (skills && skills.trim()) {
     const skillArray = skills.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 0);
     if (skillArray.length > 0) {
       students = students.filter(student => {
         const studentSkills = (student.skills || []).map(s => s.toLowerCase());
         return skillArray.some(skill => 
           studentSkills.some(ss => ss.includes(skill) || skill.includes(ss))
         );
       });
     }
   }
   
   // Filter by scores
   // Note: If scores are not in User model, we might need to calculate from TestAttempt/Submission
   // For now, filter based on what's available in User model
   if (minCodingScore && parseInt(minCodingScore) > 0) {
     students = students.filter(s => {
       const score = s.codingScore || 0;
       return score >= parseInt(minCodingScore);
     });
   }
   
   if (minAptitudeScore && parseInt(minAptitudeScore) > 0) {
     students = students.filter(s => {
       const score = s.aptitudeScore || 0;
       return score >= parseInt(minAptitudeScore);
     });
   }
   
   if (minATSScore && parseInt(minATSScore) > 0) {
     students = students.filter(s => {
       const score = s.resumeScore || 0;
       return score >= parseInt(minATSScore);
     });
   }
   
   // Transform to include college name
   const result = students.map(student => ({
     ...student.toObject(),
     collegeName: student.college?.name || student.college || 'N/A'
   }));
   
   res.json(result); 
});

// @desc Update Application Status (Shortlist/Reject)
// @route PUT /api/company/applications/:id
// @access Private (Company Admin)
import { sendEmail } from '../utils/mail.js';

const updateApplicationStatus = asyncHandler(async (req, res) => {
    const { status, emailSubject, emailBody } = req.body; // 'shortlisted', 'rejected', etc.
    console.log('Update application status request:', { id: req.params.id, status });
    
    const application = await Application.findById(req.params.id)
        .populate('job')
        .populate('student', 'name email');
    
    if (!application) {
        res.status(404);
        throw new Error('Application not found');
    }
    
    console.log('Found application:', application);
    
    // Verify ownership (optional but good practice)
    // const job = await Job.findById(application.job);
    // if (job.companyId.toString() !== req.user.company.toString()) ...

    application.status = status;
    await application.save();
    
    console.log('Updated application status to:', status);
    
    // Notify Student (In-App)
    if (status === 'shortlisted' || status === 'selected' || status === 'rejected' || status === 'interview_scheduled') {
        const messages = {
            shortlisted: `Congratulations! You have been shortlisted for the ${application.job.role} position at ${application.job.company}.`,
            selected: `Congratulations! You have been selected for the ${application.job.role} position at ${application.job.company}.`,
            rejected: `Update on your application for ${application.job.role} at ${application.job.company}.`,
            interview_scheduled: `Interview scheduled for ${application.job.role} at ${application.job.company}. Check your email for details.`
        };

        await Notification.create({
            userId: application.student._id,
            title: `Application Status: ${status.charAt(0).toUpperCase() + status.slice(1)}`,
            message: messages[status] || `Your application status has been updated to ${status}`,
            type: ['shortlisted', 'selected', 'interview_scheduled'].includes(status) ? 'success' : 'info'
        });
    }

    // Send Email if provided
    if (emailSubject && emailBody && application.student.email) {
        try {
            await sendEmail(application.student.email, emailSubject, emailBody);
            console.log(`Email sent to ${application.student.email} regarding application ${application._id}`);
        } catch (emailError) {
            console.error(`Failed to send email to ${application.student.email}:`, emailError);
            // Don't fail the request, just log it
        }
    }
    
    res.json(application);
});

// @desc Get all jobs posted by the company
// @route GET /api/company/jobs
// @access Private (Company Admin)
const getCompanyJobs = asyncHandler(async (req, res) => {
    const jobs = await Job.find({ companyId: req.user.company }).sort({ posted: -1 });
    
    // Calculate application counts for each job
    const jobIds = jobs.map(j => j._id);
    const applicationCounts = await Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: '$job', count: { $sum: 1 } } }
    ]);
    
    // Map counts to jobs
    const jobsWithCounts = jobs.map(job => {
        const countObj = applicationCounts.find(c => c._id.toString() === job._id.toString());
        return {
            ...job.toObject(),
            applicationsCount: countObj ? countObj.count : 0
        };
    });

    res.json(jobsWithCounts);
});

// @desc Get all companies
// @route GET /api/company
// @access Private (Admin/College Admin)
const getAllCompanies = asyncHandler(async (req, res) => {
    const companies = await Company.find({}).select('name industry location logo');
    res.json(companies);
});

// @desc Send Bulk Email from Company
// @route POST /api/company/email
// @access Private (Company Admin)
const sendCompanyBulkEmail = asyncHandler(async (req, res) => {
    // Reuse central logic or implement specific company restrictions here
    // For now, we delegate to the separate emailController logic but ensure separate route access
    // We can't easily call the other controller function directly because of req/res binding, 
    // so we'll implement a clean wrapper or re-import the necessary logic.
    
    // Actually, distinct implementation allows strict "Applicant Only" checks in future if needed.
    // For now, mirroring the functionality but identifying as Company.
    
    const { recipients, subject, message } = req.body;
    
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
        res.status(400); 
        throw new Error('Recipients array is required');
    }

    // Import needed utilities
    const { sendEmail } = await import('../utils/mail.js');
    const { getTemplate } = await import('../utils/emailTemplates.js');
    const EmailLog = (await import('../models/EmailLog.js')).default;
    
    const emailPromises = recipients.map(recipient => {
        let toEmail = recipient;
        // Simple personalization for now
        let finalSubject = subject;
        let finalMessage = message; 
        
        if (typeof recipient === 'object') {
            toEmail = recipient.email;
            finalSubject = finalSubject.replace(/{{student_name}}/g, recipient.name || '');
            finalMessage = finalMessage.replace(/{{student_name}}/g, recipient.name || '');
        }
        
         // Company specific: Add signature override?
         finalMessage += `\n\nBest Regards,\n${req.user.name}\n${req.company?.name || 'Hiring Team'}`;

        const { html } = getTemplate('custom', { subject: finalSubject, message: finalMessage });
        
        return sendEmail(toEmail, finalSubject, html, [])
            .then(() => ({ status: 'fulfilled', email: toEmail }))
            .catch(err => ({ status: 'rejected', email: toEmail, reason: err.message }));
    });

    const results = await Promise.all(emailPromises);
    const successCount = results.filter(r => r.status === 'fulfilled').length;
    
    // Log specifically as Company Email
    await EmailLog.create({
        sender: req.user._id,
        templateName: 'Company Bulk Email',
        subject: subject,
        content: message,
        recipientCount: recipients.length,
        status: successCount > 0 ? 'sent' : 'failed'
    });

    res.json({ 
        success: true, 
        message: `Company emails processed: ${successCount} sent.` 
    });
});

// @desc    Directly shortlist/invite a student (Headhunting)
// @route   POST /api/company/shortlist
// @access  Private (Company Admin)
const shortlistStudent = asyncHandler(async (req, res) => {
    const { studentId, jobId } = req.body;
    
    console.log('Shortlist request:', { studentId, jobId });
    console.log('User company:', req.user.company);
    
    // Validate Job Ownership
    const job = await Job.findById(jobId);
    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }
    
    console.log('Job companyId:', job.companyId);
    
    if (job.companyId.toString() !== req.user.company.toString()) {
        res.status(403);
        throw new Error('Not authorized to shortlist for this job');
    }
    
    // Check if application exists
    let application = await Application.findOne({ job: jobId, student: studentId });
    
    if (application) {
        // Update existing application
        application.status = 'shortlisted';
        await application.save();
    } else {
        // Create new application
        // Fetch student scores to snapshot
        const student = await User.findById(studentId);
        if (!student) {
            res.status(404);
            throw new Error('Student not found');
        }
        
        application = await Application.create({
            job: jobId,
            student: studentId,
            status: 'shortlisted',
            resumeScore: student.resumeScore || 0,
            codingScore: student.codingScore || 0,
            aptitudeScore: student.aptitudeScore || 0
        });
    }
    
    // Notify Student
    await Notification.create({
        userId: studentId,
        title: `You've been Shortlisted!`,
        message: `${job.company} has directly shortlisted you for the ${job.role} position. Check your applications!`,
        type: 'success'
    });

    res.json(application);
});

export { getCompanyStats, postJob, getCompanyJobs, getCompanyApplicants, searchStudents, updateApplicationStatus, getAllCompanies, sendCompanyBulkEmail, shortlistStudent };
