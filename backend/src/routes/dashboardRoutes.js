import express from 'express';
import { getStudentDashboardData } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js'; // Assuming you have an auth middleware

const router = express.Router();

router.get('/student', protect, getStudentDashboardData);

export default router;
