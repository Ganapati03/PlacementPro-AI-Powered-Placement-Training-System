import asyncHandler from 'express-async-handler';
import TestAttempt from '../models/TestAttempt.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';

// @desc    Get student profile stats
// @route   GET /api/student/profile
const getStudentProfile = asyncHandler(async (req, res) => {
    // Determine PRS, coding solved count, aptitude avg score
    const codingSubmissions = await Submission.countDocuments({ student: req.user.id, status: 'Accepted' });
    const testsTaken = await TestAttempt.countDocuments({ student: req.user.id });
    
    // Calculate dummy PRS for now (Placement Readiness Score)
    const prs = Math.min(100, (codingSubmissions * 2) + (testsTaken * 5)); 

    res.json({
        user: req.user,
        stats: {
            codingProblemsSolved: codingSubmissions,
            testsTaken,
            prsScore: prs
        }
    });
});


// @desc    Get leaderboard data
// @route   GET /api/student/leaderboard
const getLeaderboard = asyncHandler(async (req, res) => {
    // Aggregate test scores
    const leaderboard = await TestAttempt.aggregate([
        {
            $group: {
                _id: "$student",
                totalScore: { $sum: "$score" },
                testsTaken: { $sum: 1 }
            }
        },
        {
            $lookup: {
                from: "users", // collection name for User model
                localField: "_id",
                foreignField: "_id",
                as: "userDetails"
            }
        },
        {
            $unwind: "$userDetails"
        },
        {
            $project: {
                _id: 1,
                name: "$userDetails.name",
                branch: "$userDetails.branch", // Will be undefined if not in schema, defaults to null
                section: "$userDetails.section",
                totalScore: 1,
                testsTaken: 1
            }
        },
        { $sort: { totalScore: -1 } },
        { $limit: 20 } // Get top 20
    ]);

    // Format for frontend
    const formattedLeaderboard = leaderboard.map((entry, index) => ({
        rank: index + 1,
        name: entry.name,
        branch: entry.branch || 'General',
        section: entry.section || 'A',
        score: entry.totalScore,
        tests: entry.testsTaken,
        avatar: entry.name ? entry.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'
    }));

    // For now, we return the same list for department as we don't have department info in User model yet
    // In a real scenario, we would filter or group by department
    res.json({
        overall: formattedLeaderboard,
        department: formattedLeaderboard // return same for now
    });
});

export { getStudentProfile, getLeaderboard };

