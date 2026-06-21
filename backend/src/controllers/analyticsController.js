
import asyncHandler from 'express-async-handler';
import TestAttempt from '../models/TestAttempt.js';
import MockTest from '../models/MockTest.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';
import InterviewAttempt from '../models/InterviewAttempt.js';


// Helper to get formatted date keys
const formatDate = (date) => date.toISOString().split('T')[0];

// @desc    Get Student Performance Analytics
// @route   GET /api/student/performance
// @access  Private (Student)
// @desc    Get Student Performance Analytics
// @route   GET /api/student/performance
// @access  Private (Student)
export const getStudentAnalytics = asyncHandler(async (req, res) => {
    const studentId = req.user._id;

    // 1. Fetch Data
    const attempts = await TestAttempt.find({ 
        student: studentId, 
        status: 'Completed' 
    }).sort('createdAt');
    
    // Import dynamically if not top-level or ensure Imports are present
    // Assuming imports are added at top of file
    
    // Fetch Coding Submissions
    const submissions = await Submission.find({
        student: studentId,
        status: 'Accepted'
    });
    
    // Fetch Interview Attempts
    const interviews = await InterviewAttempt.find({
        student: studentId,
        status: 'Evaluated' // Only counted if evaluated
    });

    // --- 1. Weekly Trend (Based on Test Attempts + Submissions + Interviews?) ---
    // For now, let's keep it based on "Points" where each activity adds points
    // Tests: Score
    // Coding: 10 pts per problem
    // Interview: Score
    
    const weeklyMap = new Map();
    
    // Helper to add to map
    const addToWeek = (dateStr, score) => {
        const d = new Date(dateStr);
        const day = d.getDay();
        const diff = d.getDate() - day; // Adjust to Sunday
        const startOfWeek = new Date(d.setDate(diff));
        const key = startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        if (!weeklyMap.has(key)) weeklyMap.set(key, 0);
        weeklyMap.set(key, weeklyMap.get(key) + score);
    };

    attempts.forEach(a => addToWeek(a.createdAt, a.score));
    submissions.forEach(s => addToWeek(s.submittedAt, 10)); // 10 points per code solved
    interviews.forEach(i => addToWeek(i.createdAt, i.evaluation?.overallScore || 0));

    // Convert map to array and sort
    // Limit to last 5-10 weeks to prevent clutter
    const weeklyTrend = Array.from(weeklyMap.entries())
        .map(([week, score]) => ({ week, score }))
        .slice(-8); // Last 8 weeks

    // --- 2. Monthly Activity ---
    // Count total activities per month
    const monthlyMap = new Map();
    const addToMonth = (dateStr) => {
        const d = new Date(dateStr);
        const key = d.toLocaleDateString('en-US', { month: 'short' });
        if (!monthlyMap.has(key)) monthlyMap.set(key, 0);
        monthlyMap.set(key, monthlyMap.get(key) + 1);
    };
    
    attempts.forEach(a => addToMonth(a.createdAt));
    submissions.forEach(s => addToMonth(s.submittedAt));
    interviews.forEach(i => addToMonth(i.createdAt));
    
    const monthlyProgress = Array.from(monthlyMap.entries()).map(([month, count]) => ({
        month,
        tests: count,
        avg: Math.min(100, count * 5) // Mock "intensity" percentage based on count
    }));


    // --- 3. PRS & Detailed Stats ---
    
    // Aptitude Score (Avg of Test Attempts)
    const totalTestScore = attempts.reduce((acc, curr) => acc + curr.score, 0);
    const avgTestScore = attempts.length > 0 ? Math.round(totalTestScore / attempts.length) : 0;
    
    // DSA Score (Normalized: 50 problems = 100%)
    const uniqueSolved = new Set(submissions.map(s => s.codingQuestion.toString())).size;
    const dsaScore = Math.min(100, (uniqueSolved / 50) * 100);
    
    // Communication Score (Avg of Interview Scores)
    const totalInterviewScore = interviews.reduce((acc, curr) => acc + (curr.evaluation?.overallScore || 0), 0);
    const avgInterviewScore = interviews.length > 0 ? Math.round(totalInterviewScore / interviews.length) : 0;
    
    // Resume Score (Binary: 0 or 100 depending on if uploaded, or use resume parser score later)
    // Using req.user.resume (string URL)
    const resumeScore = req.user.resume ? 90 : 20; // 90 if uploaded, 20 if not
    
    // PRS Formula: 
    // 30% Aptitude + 40% DSA + 20% Communication + 10% Resume
    const prs = Math.round(
        (avgTestScore * 0.3) + 
        (dsaScore * 0.4) + 
        (avgInterviewScore * 0.2) + 
        (resumeScore * 0.1)
    );
    
    const detailedStats = {
        dsa: Math.round(dsaScore),
        aptitude: avgTestScore,
        resume: resumeScore,
        communication: avgInterviewScore
    };
    
    // Skill Breakdown (Derived from these stats)
    const skillBreakdown = [
        { skill: 'Data Structures', level: Math.round(dsaScore), color: 'bg-[#2EC866]' }, // Direct map from DSA
        { skill: 'Aptitude & Logic', level: avgTestScore, color: 'bg-blue-500' }, // Direct map from Aptitude
        { skill: 'Communication', level: avgInterviewScore, color: 'bg-orange-500' }, // Direct map from Interview
        { skill: 'Problem Solving', level: Math.round((dsaScore + avgTestScore) / 2), color: 'bg-purple-500' }, // Mixed
        { skill: 'Technical Depth', level: Math.round((dsaScore * 0.7) + (avgInterviewScore * 0.3)), color: 'bg-yellow-500' }, // Mixed
    ];

    // --- 4. Rank Calculation (Real) ---
    // Update PRS Cache for this user
    if (req.user.prsScore !== prs) {
        req.user.prsScore = prs;
        await req.user.save();
    }

    // Count users with higher PRS in the system (Role: student)
    const betterStudentsCount = await User.countDocuments({ 
        role: 'student', 
        prsScore: { $gt: prs } 
    });
    
    // Rank is (People better than you) + 1
    const rank = betterStudentsCount + 1;

    res.json({
        weeklyTrend,
        monthlyProgress,
        skillBreakdown,
        prs,
        detailedStats,
        keyMetrics: {
            testsTaken: attempts.length,
            avgScore: avgTestScore,
            bestRank: `#${rank}`,
            streak: "Active" 
        }
    });
});

// @desc    Get Admin Analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
// @desc    Get Admin Analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
export const getAdminAnalytics = asyncHandler(async (req, res) => {
    // 1. Overall Placement Stats
    const totalStudents = await User.countDocuments({ role: 'student' });
    const placedStudents = await User.countDocuments({ role: 'student', placementStatus: 'placed' });
    
    // Placement Distribution
    const placementStats = await User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: "$placementStatus", count: { $sum: 1 } } }
    ]);
    
    // 2. Department-wise Performance
    // Requires lookup from TestAttempt -> Student -> Department
    const deptPerformance = await TestAttempt.aggregate([
        { $match: { status: 'Completed' } },
        {
            $lookup: {
                from: 'users',
                localField: 'student',
                foreignField: '_id',
                as: 'studentDetails'
            }
        },
        { $unwind: "$studentDetails" }, // Unwind the student array
        {
            $group: {
                _id: "$studentDetails.department",
                avgScore: { $avg: "$score" }
            }
        },
        { $sort: { avgScore: -1 } } // Highest performing dept first
    ]);
    
    // 3. Overall Performance Trend (Monthly Avg of batch)
    // Similar to student trend but aggregated for ALL students
    const performanceTrend = await TestAttempt.aggregate([
        { $match: { status: 'Completed' } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                avgScore: { $avg: "$score" }
            }
        },
        { $sort: { "_id": 1 } },
        { $limit: 30 } // Last 30 days
    ]);

    // Format for Recharts
    const trendData = performanceTrend.map(item => ({
        date: item._id,
        score: Math.round(item.avgScore)
    }));
    
    const departmentData = deptPerformance.map(item => ({
        name: item._id || 'Unknown', // Handle missing department
        score: Math.round(item.avgScore)
    })).filter(d => d.name !== 'Unknown');

    // 4. Student Activity (Active vs Inactive logic?)
    // Simplified: Tests taken today
    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const testsToday = await TestAttempt.countDocuments({ createdAt: { $gte: startOfDay } });

    res.json({
        totalStudents,
        placedStudents,
        placementRate: totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0,
        placementDistribution: placementStats.map(s => ({ name: s._id.replace('_', ' '), value: s.count })),
        departmentPerformance: departmentData,
        performanceTrend: trendData,
        activity: {
            testsToday
        }
    });
});
