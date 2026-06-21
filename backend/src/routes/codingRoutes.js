
import express from 'express';
const router = express.Router();
import { getQuestions, getQuestionById, createQuestion, submitCode, runCode } from '../controllers/codingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.post('/run', protect, runCode);
router.get('/questions', protect, getQuestions);
router.get('/questions/:id', protect, getQuestionById);
router.post('/questions', protect, authorize('admin', 'college_admin'), createQuestion);
router.post('/questions/:id/submit', protect, submitCode);

export default router;
