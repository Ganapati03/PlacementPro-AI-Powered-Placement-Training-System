import express from 'express';
const router = express.Router();
import { getStudentProfile, getLeaderboard } from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';

router.get('/profile', protect, getStudentProfile);
router.get('/leaderboard', protect, getLeaderboard);
// Add dashboard, analytics etc.

export default router;
