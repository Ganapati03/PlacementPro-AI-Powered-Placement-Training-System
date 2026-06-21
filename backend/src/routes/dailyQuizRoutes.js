import express from 'express';
const router = express.Router();
import { getDailyQuizzes, createDailyQuiz, deleteDailyQuiz } from '../controllers/dailyQuizController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/').get(getDailyQuizzes).post(protect, authorize('admin', 'college_admin'), createDailyQuiz);
router.route('/:id').delete(protect, authorize('admin', 'college_admin'), deleteDailyQuiz);

export default router;
