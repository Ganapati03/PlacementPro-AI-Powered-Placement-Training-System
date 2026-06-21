
import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getStudentAnalytics, getAdminAnalytics } from '../controllers/analyticsController.js';

const router = express.Router();

router.get('/student', protect, getStudentAnalytics);
router.get('/admin', protect, getAdminAnalytics);

export default router;
