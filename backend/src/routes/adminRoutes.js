import express from 'express';
const router = express.Router();
import { 
  getAllStudents, 
  getAdminDashboard, 
  getCheatReports, 
  getAdminLeaderboard,
  getEmailTargetStudents,
  getBatchStudents,
  sendBulkEmailWithTemplate
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.use(protect);
router.use(authorize('admin', 'college_admin'));

router.get('/students', getAllStudents);
router.get('/students/email-targets', getEmailTargetStudents);
router.get('/batches/:batchId/students', getBatchStudents);
router.post('/send-bulk-email', sendBulkEmailWithTemplate);
router.get('/dashboard', getAdminDashboard);
router.get('/cheat-reports', getCheatReports);
router.get('/leaderboard', getAdminLeaderboard);

export default router;
