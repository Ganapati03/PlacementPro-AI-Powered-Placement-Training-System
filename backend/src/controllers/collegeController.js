import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Job from '../models/Job.js';
import College from '../models/College.js';

// @desc Get List of Colleges
// @route GET /api/college/list
// @access Public
const getColleges = asyncHandler(async (req, res) => {
    const colleges = await College.find({}).select('name _id');
    res.json(colleges);
});

// @desc Get College Dashboard Stats
// @route GET /api/college/stats
// @access Private (College Admin)
const getCollegeStats = asyncHandler(async (req, res) => {
    const collegeId = req.user.college;
    if (!collegeId) {
        res.status(400);
        throw new Error('User not associated with a college');
    }

    const studentCount = await User.countDocuments({ college: collegeId, role: 'student' });
    
    // Jobs eligible for this college
    const jobsCount = await Job.countDocuments({ 
        $or: [{ eligibleColleges: collegeId }, { eligibleColleges: { $size: 0 } }] 
    }); 
    
    res.json({ studentCount, jobsCount });
});

// @desc Get Students of College
// @route GET /api/college/students
// @access Private (College Admin)
const getCollegeStudents = asyncHandler(async (req, res) => {
    const { department, year, section } = req.query;
    const query = { college: req.user.college, role: 'student' };
    
    if (department) query.department = department;
    if (year) query.year = year;
    if (section) query.section = section;

    const students = await User.find(query).select('-password');
    res.json(students);
});

// @desc Verify a student (Example feature)
// @route PUT /api/college/students/:id/verify
// @access Private (College Admin)
const verifyStudent = asyncHandler(async (req, res) => {
    const student = await User.findById(req.params.id);
    if (!student || student.college.toString() !== req.user.college.toString()) {
        res.status(404);
        throw new Error('Student not found or not from your college');
    }
    
    student.isVerified = true; // Assuming we add this field, strictly optional for now
    await student.save();
    res.json(student);
});

export { getCollegeStats, getCollegeStudents, verifyStudent, getColleges };
