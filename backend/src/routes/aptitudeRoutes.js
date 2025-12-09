import express from 'express';
const router = express.Router();
import { getQuestions, createQuestion, submitAptitude } from '../controllers/aptitudeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/questions', protect, getQuestions);
router.post('/questions', protect, authorize('admin'), createQuestion);
router.post('/submit', protect, submitAptitude);

export default router;
