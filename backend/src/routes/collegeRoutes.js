import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getCollegeStats, getCollegeStudents, verifyStudent, getColleges } from '../controllers/collegeController.js';

const router = express.Router();

router.get('/list', getColleges); // Public
router.get('/stats', protect, authorize('college_admin'), getCollegeStats);
router.get('/students', protect, authorize('college_admin'), getCollegeStudents);
router.put('/students/:id/verify', protect, authorize('college_admin'), verifyStudent);

export default router;
