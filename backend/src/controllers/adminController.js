import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import ProctorLog from '../models/ProctorLog.js';
import TestAttempt from '../models/TestAttempt.js';

// @desc    Get all students
// @route   GET /api/admin/students
const getAllStudents = asyncHandler(async (req, res) => {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
});

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
const getAdminDashboard = asyncHandler(async (req, res) => {
    const studentCount = await User.countDocuments({ role: 'student' });
    const testsTaken = await TestAttempt.countDocuments();
    const severeCheating = await ProctorLog.countDocuments({ overallCheatScore: { $gt: 50 } });
    
    res.json({
        studentCount,
        testsTaken,
        severeCheating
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
    const leaderboard = await TestAttempt.aggregate([
        { $unwind: "$answers" },
        {
            $group: {
                _id: "$student",
                totalScore: { $sum: "$answers.marksObtained" },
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
                testsTaken: { $addToSet: "$_id" } // count unique test attempts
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
        { $unwind: "$userDetails" },
        {
            $project: {
                _id: 1,
                name: "$userDetails.name",
                dept: "$userDetails.branch",
                year: "$userDetails.batch", // Assuming batch stores year info roughly or we use it
                totalScore: 1,
                codingScore: 1,
                aptitudeScore: 1,
                testsTakenCount: { $size: "$testsTaken" }
            }
        },
        { $sort: { totalScore: -1 } },
        { $limit: 50 }
    ]);

    const formatted = leaderboard.map((entry, index) => ({
        rank: index + 1,
        name: entry.name,
        dept: entry.dept || 'CSE',
        year: entry.year || '4th',
        score: entry.totalScore,
        coding: entry.totalScore > 0 ? Math.round((entry.codingScore / entry.totalScore) * 100) : 0, // rough % of total score contributed by coding
        aptitude: entry.totalScore > 0 ? Math.round((entry.aptitudeScore / entry.totalScore) * 100) : 0, 
        badges: Math.floor(entry.totalScore / 100) // Mock logic for badges
    }));

    res.json(formatted);
});

export { getAllStudents, getAdminDashboard, getCheatReports, getAdminLeaderboard };

