import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import ProctorLog from '../models/ProctorLog.js';
import TestAttempt from '../models/TestAttempt.js';
import EmailLog from '../models/EmailLog.js';
import { processBulkEmail, logEmailOperation, validateRecipientAccess } from '../services/emailService.js';

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin, College Admin) - Admin restricted to their own college
const getAllStudents = asyncHandler(async (req, res) => {
    const { sortBy, sortOrder, department, batch, placementStatus, college } = req.query;
    
    let query = { role: 'student' };
    
    // Apply college filtering - both admin and college_admin restricted to their college
    if (req.user.role === 'college_admin' || req.user.role === 'admin') {
        if (req.user.college) {
            query.college = req.user.college;
        } else {
            // If admin has no college assigned, return empty (security: no access)
            return res.json([]);
        }
    }
    
    // Apply filters
    if (department && department !== 'all') {
        query.department = new RegExp(department, 'i');
    }
    if (batch && batch !== 'all') {
        query.batch = batch;
    }
    if (placementStatus && placementStatus !== 'all') {
        query.placementStatus = placementStatus;
    }
    if (college && college !== 'all' && (req.user.role === 'admin' || req.user.role === 'college_admin')) {
        // Additional college filter if provided (for admin filtering)
        query.college = college;
    }
    
    // Build sort object
    let sort = {};
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    
    switch (sortBy) {
        case 'department':
            sort = { department: sortDirection };
            break;
        case 'year':
            sort = { year: sortDirection };
            break;
        case 'batch':
            sort = { batch: sortDirection };
            break;
        case 'placementStatus':
            sort = { placementStatus: sortDirection };
            break;
        case 'name':
            sort = { name: sortDirection };
            break;
        case 'createdAt':
            sort = { createdAt: sortDirection };
            break;
        default:
            sort = { createdAt: -1 }; // Default: newest first
    }
    
    const students = await User.find(query)
        .select('-password')
        .populate('college', 'name')
        .sort(sort);
    
    res.json(students);
});

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
const getAdminDashboard = asyncHandler(async (req, res) => {
    let studentQuery = { role: 'student' };
    if (req.user.role === 'college_admin') {
        studentQuery.college = req.user.college;
    }

    const studentCount = await User.countDocuments(studentQuery);
    
    // Placement Rate calculation
    const placedCount = await User.countDocuments({ 
        ...studentQuery, 
        placementStatus: 'placed' 
    });
    
    const placementRate = studentCount > 0 ? Math.round((placedCount / studentCount) * 100) : 0;

    // Tests Taken & Participation
    let testsTaken = 0;
    let severeCheating = 0;
    let activeStudentsCount = 0;

    if (req.user.role === 'college_admin') {
        const studentIds = await User.find(studentQuery).distinct('_id');
        testsTaken = await TestAttempt.countDocuments({ student: { $in: studentIds } });
        severeCheating = await ProctorLog.countDocuments({ student: { $in: studentIds }, overallCheatScore: { $gt: 50 } });
        
        // Count students who have taken at least one test
        const activeUsers = await TestAttempt.distinct('student', { student: { $in: studentIds } });
        activeStudentsCount = activeUsers.length;
    } else {
        testsTaken = await TestAttempt.countDocuments();
        severeCheating = await ProctorLog.countDocuments({ overallCheatScore: { $gt: 50 } });
        const activeUsers = await TestAttempt.distinct('student');
        activeStudentsCount = activeUsers.length;
    }
    
    const participationRate = studentCount > 0 ? Math.round((activeStudentsCount / studentCount) * 100) : 0;
    
    res.json({
        studentCount,
        testsTaken,
        severeCheating,
        placementRate,
        participationRate
    });
});

// @desc    Get cheat reports
// @route   GET /api/admin/cheat-reports
const getCheatReports = asyncHandler(async (req, res) => {
    const logs = await ProctorLog.find()
        .populate('student', 'name email')
        .populate('examId', 'title');
    res.json(logs);
});


// @desc    Get admin leaderboard
// @route   GET /api/admin/leaderboard
const getAdminLeaderboard = asyncHandler(async (req, res) => {
    const { category, dept } = req.query;

    const pipeline = [
        { $unwind: "$answers" },
        {
            $group: {
                _id: "$student",
                totalScore: { $sum: "$score" }, // Wait, sum of score from TestAttempt is per attempt. Sum of answers.marksObtained is more granular. Use answers.marksObtained for consistency if previous logic used it. 
                // Previous logic: totalScore: { $sum: "$answers.marksObtained" }
                // Actually testAttempt has 'score' field which is sum of marks. 
                // Let's stick to previous granular logic for category split.
                rawTotalScore: { $sum: "$answers.marksObtained" },
                codingScore: { 
                    $sum: { 
                        $cond: [{ $eq: ["$answers.onModel", "CodingQuestion"] }, "$answers.marksObtained", 0] 
                    } 
                },
                aptitudeScore: { 
                    $sum: { 
                        $cond: [{ $eq: ["$answers.onModel", "AptitudeQuestion"] }, "$answers.marksObtained", 0] 
                    } 
                },
                testsTaken: { $addToSet: "$_id" }
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "userDetails"
            }
        },
        { $unwind: "$userDetails" }
    ];

    // Filter by Department if provided and not 'all'
    if (dept && dept !== 'all') {
        pipeline.push({
            $match: {
                "userDetails.department": { $regex: new RegExp(`^${dept}$`, 'i') } // Case insensitive match
            }
        });
    }

    // Filter by College if College Admin
    if (req.user.role === 'college_admin') {
         // Assuming req.user.college is populated or available. User model usually has it as ObjectId.
         // We need to match ObjectId with ObjectId.
         // In $lookup, 'userDetails' is an array [userObject].
         pipeline.push({
             $match: {
                 "userDetails.college": req.user.college
             }
         });
    }

    pipeline.push({
        $project: {
            _id: 1,
            name: "$userDetails.name",
            dept: "$userDetails.department", // Corrected field name
            year: "$userDetails.year",
            totalScore: "$rawTotalScore", // Use calculated sum from answers
            codingScore: 1,
            aptitudeScore: 1,
            testsTakenCount: { $size: "$testsTaken" }
        }
    });

    // Sort based on Category
    let sortStage = { totalScore: -1 };
    if (category === 'coding') {
        sortStage = { codingScore: -1 };
    } else if (category === 'aptitude') {
        sortStage = { aptitudeScore: -1 };
    }
    pipeline.push({ $sort: sortStage });
    pipeline.push({ $limit: 50 });

    const leaderboard = await TestAttempt.aggregate(pipeline);

    const formatted = leaderboard.map((entry, index) => ({
        rank: index + 1,
        name: entry.name,
        dept: entry.dept || 'N/A',
        year: entry.year || 'N/A',
        score: entry.totalScore,
        coding: entry.totalScore > 0 ? Math.round((entry.codingScore / entry.totalScore) * 100) : 0,
        aptitude: entry.totalScore > 0 ? Math.round((entry.aptitudeScore / entry.totalScore) * 100) : 0, 
        badges: Math.floor(entry.totalScore / 100)
    }));

    res.json(formatted);
});

// @desc    Get students formatted for email operations
// @route   GET /api/admin/students/email-targets
const getEmailTargetStudents = asyncHandler(async (req, res) => {
    const { department, year, section } = req.query;
    
    let query = { role: 'student' };
    
    // Apply college filtering for college admins
    if (req.user.role === 'college_admin') {
        query.college = req.user.college;
    }
    
    // Apply additional filters if provided
    if (department && department !== 'all') {
        query.department = department;
    }
    if (year && year !== 'all') {
        query.year = year;
    }
    if (section && section !== 'all') {
        query.section = section;
    }
    
    const students = await User.find(query)
        .select('name email department year section batch')
        .populate('college', 'name');
    
    // Format students for email operations
    const formattedStudents = students.map(student => ({
        _id: student._id,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        section: student.section,
        batch: student.batch,
        collegeName: student.college?.name
    }));
    
    res.json(formattedStudents);
});

// @desc    Get students in a specific batch
// @route   GET /api/admin/batches/:batchId/students
const getBatchStudents = asyncHandler(async (req, res) => {
    const { batchId } = req.params;
    
    let query = { 
        role: 'student',
        batch: batchId
    };
    
    // Apply college filtering for college admins
    if (req.user.role === 'college_admin') {
        query.college = req.user.college;
    }
    
    const students = await User.find(query)
        .select('name email department year section batch')
        .populate('college', 'name');
    
    if (students.length === 0) {
        res.status(404);
        throw new Error('No students found in this batch or batch does not exist');
    }
    
    // Format students for email operations
    const formattedStudents = students.map(student => ({
        _id: student._id,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        section: student.section,
        batch: student.batch,
        collegeName: student.college?.name
    }));
    
    res.json({
        batchId,
        batchName: `${batchId} - ${students[0]?.department || 'Mixed'} Department`,
        studentCount: students.length,
        students: formattedStudents
    });
});

// @desc    Send bulk email with template integration
// @route   POST /api/admin/send-bulk-email
const sendBulkEmailWithTemplate = asyncHandler(async (req, res) => {
    const { 
        recipients, 
        templateId, 
        subject, 
        message, 
        examName,
        batchInfo 
    } = req.body;
    
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
        res.status(400);
        throw new Error('Recipients array is required');
    }
    
    if (!subject || !message) {
        res.status(400);
        throw new Error('Subject and message are required');
    }
    
    // Validate recipient access for college admins
    const accessValidation = await validateRecipientAccess(recipients, req.user, User);
    if (!accessValidation.valid) {
        res.status(403);
        throw new Error(accessValidation.message);
    }
    
    try {
        // Process bulk email using the email service
        const emailResults = await processBulkEmail(
            recipients,
            subject,
            message,
            examName,
            'template'
        );
        
        // Log the email operation
        await logEmailOperation({
            sender: req.user._id,
            templateName: templateId ? 'Template-based Email' : 'Custom Email',
            subject: subject,
            content: message,
            recipientCount: recipients.length,
            recipients: emailResults.results.map(r => ({
                email: r.email,
                status: r.status === 'fulfilled' ? 'sent' : 'failed',
                error: r.reason
            })),
            templateId: templateId || undefined,
            batchInfo: batchInfo || undefined,
            status: emailResults.summary.failed === 0 ? 'sent' : 
                    emailResults.summary.successful === 0 ? 'failed' : 'partial'
        });
        
        // Return detailed results
        res.json({
            success: true,
            message: `Bulk email processed: ${emailResults.summary.successful} sent, ${emailResults.summary.failed} failed`,
            summary: emailResults.summary,
            recipientCount: recipients.length
        });
        
    } catch (error) {
        console.error('Bulk email error:', error);
        res.status(500);
        throw new Error('Failed to send bulk email: ' + error.message);
    }
});

export { 
    getAllStudents, 
    getAdminDashboard, 
    getCheatReports, 
    getAdminLeaderboard,
    getEmailTargetStudents,
    getBatchStudents,
    sendBulkEmailWithTemplate
};

