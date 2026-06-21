import express from 'express';
const router = express.Router();
import { getStudentProfile, getLeaderboard, updateStudentProfile, getPerformanceAnalytics } from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';

router.get('/profile', protect, getStudentProfile);
router.put('/profile', protect, updateStudentProfile);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/performance', protect, getPerformanceAnalytics);

export default router;
