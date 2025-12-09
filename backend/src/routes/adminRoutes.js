import express from 'express';
const router = express.Router();
import { getAllStudents, getAdminDashboard, getCheatReports, getAdminLeaderboard } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.use(protect);
router.use(authorize('admin'));

router.get('/students', getAllStudents);
router.get('/dashboard', getAdminDashboard);
router.get('/cheat-reports', getCheatReports);
router.get('/leaderboard', getAdminLeaderboard);

export default router;
