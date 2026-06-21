import asyncHandler from 'express-async-handler';
import TestAttempt from '../models/TestAttempt.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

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


// @desc    Get leaderboard data (filtered by college)
// @route   GET /api/student/leaderboard
const getLeaderboard = asyncHandler(async (req, res) => {
    const userCollege = req.user.college;
    
    // If user doesn't have a college, return empty leaderboards
    if (!userCollege) {
        return res.json({
            overall: [],
            department: []
        });
    }

    // 1. Overall College Leaderboard (All students from the same college)
    const overallPipeline = [
        {
            $group: {
                _id: "$student",
                totalScore: { $sum: "$score" }, // Using score from TestAttempt directly as it's easier 
                testsTaken: { $sum: 1 }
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
            $match: {
                "userDetails.college": userCollege
            }
        },
        {
            $project: {
                _id: 1,
                name: "$userDetails.name",
                department: "$userDetails.department",
                section: "$userDetails.section",
                college: "$userDetails.college",
                totalScore: 1,
                testsTaken: 1
            }
        },
        { $sort: { totalScore: -1 } },
        { $limit: 50 }
    ];

    const overallData = await TestAttempt.aggregate(overallPipeline);

    // 2. Department Leaderboard (Filtered by college and department)
    const userDept = req.user.department;
    let deptData = [];
    
    if (userDept) {
        const deptPipeline = [
            {
                $group: {
                    _id: "$student",
                    totalScore: { $sum: "$score" },
                    testsTaken: { $sum: 1 }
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
                $match: {
                    "userDetails.college": userCollege,
                    "userDetails.department": userDept
                }
            },
            {
                $project: {
                    _id: 1,
                    name: "$userDetails.name",
                    department: "$userDetails.department",
                    section: "$userDetails.section",
                    college: "$userDetails.college",
                    totalScore: 1,
                    testsTaken: 1
                }
            },
            { $sort: { totalScore: -1 } },
            { $limit: 50 }
        ];
        deptData = await TestAttempt.aggregate(deptPipeline);
    }

    const formatEntry = (entry, index) => ({
        rank: index + 1,
        name: entry.name,
        branch: entry.department || 'General',
        section: entry.section || 'A',
        score: entry.totalScore,
        tests: entry.testsTaken,
        avatar: entry.name ? entry.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U'
    });

    res.json({
        overall: overallData.map(formatEntry),
        department: deptData.map(formatEntry)
    });
});

// @desc    Update student profile
// @route   PUT /api/student/profile
const updateStudentProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        user.bio = req.body.bio || user.bio;
        user.phone = req.body.phone || user.phone;
        user.skills = req.body.skills || user.skills;
        user.githubLink = req.body.githubLink || user.githubLink;
        user.linkedinLink = req.body.linkedinLink || user.linkedinLink;
        user.profilePicture = req.body.profilePicture || user.profilePicture;

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            bio: updatedUser.bio,
            phone: updatedUser.phone,
            skills: updatedUser.skills,
            githubLink: updatedUser.githubLink,
            linkedinLink: updatedUser.linkedinLink,
            profilePicture: updatedUser.profilePicture,
            token: generateToken(updatedUser._id) // Optional: refresh token if needed
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get student performance analytics
// @route   GET /api/student/performance
const getPerformanceAnalytics = asyncHandler(async (req, res) => {
    // 1. Get Weekly Trend (Mocked Logic based on current score to match frontend simulation for now, 
    // real implementation would group TestAttempts by week)
    
    // Get distinct test attempts sorted by date
    const attempts = await TestAttempt.find({ student: req.user._id })
        .sort({ createdAt: 1 })
        .limit(10); // Last 10 attempts

    // If we have real attempts, use them. If only 1 (seeded), simulate history relative to it.
    let weeklyData = [];
    if (attempts.length === 0) {
        weeklyData = [
            { week: 'Week 1', score: 0 },
            { week: 'Week 2', score: 0 },
            { week: 'Week 3', score: 0 },
            { week: 'Week 4', score: 0 },
            { week: 'Current', score: 0 }
        ];
    } else if (attempts.length === 1) {
        // Simulate history like frontend does
        const currentScore = attempts[0].score;
        console.log(`Generating trend for student ${req.user.name} with score ${currentScore}`);
        
        // Create a steeper curve to make it visually distinct
        weeklyData = [
            { week: 'Week 1', score: Math.max(40, currentScore - 30) },
            { week: 'Week 2', score: Math.max(45, currentScore - 20) },
            { week: 'Week 3', score: Math.max(50, currentScore - 15) },
            { week: 'Week 4', score: Math.max(60, currentScore - 5) },
            { week: 'Current', score: currentScore }
        ];
    } else {
        // Use actual attempts if multiple exist
        // Simplified mapping for demo
        weeklyData = attempts.map((a, i) => ({
             week: `Attempt ${i+1}`,
             score: a.score
        })).slice(-5); // Take last 5
    }

    res.json({
        weeklyTrend: weeklyData,
        // Add other stats if needed
    });
});

export { getStudentProfile, getLeaderboard, updateStudentProfile, getPerformanceAnalytics };

