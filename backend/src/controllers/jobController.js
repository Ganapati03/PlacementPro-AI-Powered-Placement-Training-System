import asyncHandler from 'express-async-handler';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import TestAttempt from '../models/TestAttempt.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Get all jobs (Student/College Admin/Company Admin)
// @route   GET /api/jobs
// @desc    Get all jobs (Student/College Admin/Company Admin)
// @route   GET /api/jobs
const getJobs = asyncHandler(async (req, res) => {
  const user = req.user;
  console.log(`[DEBUG] getJobs called by User: ${user._id} Role: ${user.role} College: ${user.college}`);
  
  let query = {};
  
  // Student: sees open jobs or jobs for their college
  if (user.role === 'student' && user.college) {
      query = {
          $or: [
              { eligibleColleges: user.college },
              { eligibleColleges: { $size: 0 } }, 
              { eligibleColleges: { $exists: false } }
          ]
      };
      console.log(`[DEBUG] Student query:`, JSON.stringify(query));
  }
  
  const jobs = await Job.find(query).sort({ posted: -1 });
  console.log(`[DEBUG] getJobs returning ${jobs.length} jobs`);
  res.json(jobs);
});

// @desc    Get jobs posted by company (Company Admin)
// @route   GET /api/jobs/company
const getCompanyJobs = asyncHandler(async (req, res) => {
    try {
        const fs = await import('fs');
        fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] getCompanyJobs User: ${req.user._id} Company: ${req.user.company}\n`);
    } catch(e) {}
    
    // Assuming user.company is populated or available
    const jobs = await Job.find({ companyId: req.user.company }).sort({ posted: -1 });
    
    try {
        const fs = await import('fs');
        fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] Found ${jobs.length} jobs.\n`);
    } catch(e) {}
    res.json(jobs);
});

// @desc Apply for a job
// @route POST /api/jobs/:id/apply
// @access Private (Student)
const applyJob = asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }

    const alreadyApplied = await Application.findOne({
        job: req.params.id,
        student: req.user._id
    });

    if (alreadyApplied) {
        res.status(400);
        throw new Error('You have already applied for this job');
    }

    // Calculate real scores
    const codingSubmissions = await Submission.countDocuments({ student: req.user._id, status: 'Accepted' });
    const tests = await TestAttempt.find({ student: req.user._id });
    
    // Simple logic for aptitude vs coding from tests
    let totalAptitudeMarks = 0;
    let totalAptitudeMax = 0;
    // For simplicity, just taking average of test scores for aptitude for now, or random mock if no data
    // In real app, we would query TestAttempt details.
    // For now:
    const aptitudeScore = tests.length > 0 ? 
        Math.round(tests.reduce((acc, t) => acc + t.score, 0) / tests.length) : 
        0; // Fallback or 0

    const application = await Application.create({
        job: req.params.id,
        student: req.user._id,
        resumeScore: 85, // Mocked for now (AI Resume score)
        codingScore: codingSubmissions * 10, // Mock formatting
        aptitudeScore: aptitudeScore
    });

    res.status(201).json(application);
});

// @desc    Create job (Admin / Company Admin)
// @route   POST /api/jobs
const createJob = asyncHandler(async (req, res) => {
    let jobData = req.body;
    console.log(`[DEBUG] createJob called by User: ${req.user._id} Role: ${req.user.role}`);
    console.log(`[DEBUG] Job Data received:`, JSON.stringify(jobData));

    // If Company Admin, force companyId
    if (req.user.role === 'company_admin') {
        if (!req.user.company) {
            console.error(`[DEBUG] User ${req.user._id} has NO COMPANY linked!`);
            res.status(400);
            throw new Error('User is not linked to a company');
        }
        jobData.companyId = req.user.company;
        console.log(`[DEBUG] Assigned companyId from user: ${req.user.company}`);
        
        // Fetch company name to ensure it's saved
        const comp = await import('../models/Company.js').then(m => m.default.findById(req.user.company));
        if (comp) {
            jobData.company = comp.name;
            jobData.logo = comp.logo; // Also carry over logo
        } else {
             console.error(`[DEBUG] Company document not found for ID: ${req.user.company}`);
        }
    } 
    // If ADMIN is posting, check if they provided companyId (which they should from AdminContentManager)
    else if (req.user.role === 'admin') {
         console.log(`[DEBUG] Admin posting. CompanyId provided: ${jobData.companyId}`);
    }

    const job = await Job.create(jobData);
    console.log(`[DEBUG] Job created: ${job._id}`);
    res.status(201).json(job);
});

// @desc    Get applicants for a job
// @route   GET /api/jobs/:id/applicants
const getJobApplicants = asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    
    // Security check: only owner company or system admin
    if (req.user.role === 'company_admin' && job.companyId.toString() !== req.user.company.toString()) {
        res.status(403);
        throw new Error('Not authorized to view applicants for this job');
    }

    const applicants = await Application.find({ job: req.params.id })
        .populate('student', 'name email branch batch resume skills profilePicture')
        .sort({ appliedAt: -1 });

    res.json(applicants);
});

// @desc    Get all applicants for company
// @route   GET /api/jobs/applications/company
const getCompanyApplications = asyncHandler(async (req, res) => {
    // Find all jobs by this company
    const jobs = await Job.find({ companyId: req.user.company });
    const jobIds = jobs.map(j => j._id);

    // Find applications for these jobs
    const applications = await Application.find({ job: { $in: jobIds } })
        .populate('student', 'name email branch batch resume skills profilePicture')
        .populate('job', 'role')
        .sort({ appliedAt: -1 });

    res.json(applications);
});

// @desc    Update application status (Shortlist/Reject)
// @route   PUT /api/jobs/applications/:id/status
const updateApplicationStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('student').populate('job');

    if (!application) {
        res.status(404);
        throw new Error('Application not found');
    }

    // Verify ownership
    // const job = await Job.findById(application.job); (Already populated)
    const job = application.job;
    // Check if job exists and has companyId (it should)
    if (!job || !job.companyId) {
         // Fallback if data corruption or old data
         console.warn(`[WARNING] Job ${job?._id} has no companyId!`);
         // res.status(500); throw new Error('Job data corrupted'); 
    } 
    
    // Authorization Check
    if (req.user.role === 'company_admin') {
        if (!req.user.company) {
            console.error(`[AUTH ERROR] User ${req.user._id} (Company Admin) has NO COMPANY ID linked.`);
            res.status(403);
            throw new Error('User not linked to any company. Contact Admin.');
        }
        
        if (job.companyId && job.companyId.toString() !== req.user.company.toString()) {
             res.status(403);
             throw new Error('Not authorized to update this application');
        }
    }

    application.status = status;
    await application.save();

    // Create Notification
    try {
        await Notification.create({
             userId: application.student._id,
             title: `Application Update: ${job.role}`,
             message: `Your application status for ${job.role} at ${job.company || 'the company'} has been updated to: ${status.replace('_', ' ')}.`,
             type: status === 'shortlisted' || status === 'selected' ? 'success' : status === 'rejected' ? 'alert' : 'info'
        });
    } catch (notifErr) {
        console.error("Failed to create notification:", notifErr);
    }

    // Mock Email Notification
    console.log(`[EMAIL SENT] To: ${application.student.email} | Subject: Update on your application for ${job.role} | Body: Your status is now ${status}`);

    res.json(application);
});

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (Company Admin)
const updateJob = asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);

    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }

    // Check ownership
    if (req.user.role === 'company_admin') {
         if (job.companyId.toString() !== req.user.company.toString()) {
            res.status(403);
            throw new Error('Not authorized to update this job');
         }
    } else if (req.user.role !== 'admin') {
         // Only admin and company_admin can update
         res.status(403);
         throw new Error('Not authorized');
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    res.json(updatedJob);
});

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private (Company Admin)
const deleteJob = asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);

    if (!job) {
        res.status(404);
        throw new Error('Job not found');
    }

    // Check ownership
    if (req.user.role === 'company_admin') {
         if (job.companyId.toString() !== req.user.company.toString()) {
            res.status(403);
            throw new Error('Not authorized to delete this job');
         }
    } else if (req.user.role !== 'admin') {
         res.status(403);
         throw new Error('Not authorized');
    }

    // Optional: Delete applications associated with this job?
    // For now, let's keep applications but maybe mark them or just soft delete job.
    // Hard delete for now as per request.
    await Job.deleteOne({ _id: req.params.id }); 
    // Or job.remove() depending on mongoose version, deleteOne is safer in newer versions.

    res.json({ message: 'Job removed', id: req.params.id });
});

export { getJobs, getCompanyJobs, createJob, applyJob, getJobApplicants, getCompanyApplications, updateApplicationStatus, updateJob, deleteJob };
