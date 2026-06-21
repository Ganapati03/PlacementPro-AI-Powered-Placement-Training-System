import express from 'express';
const router = express.Router();
import { getQuestions, createQuestion, submitAptitude, getCategories, createCategory, deleteCategory, deleteQuestion } from '../controllers/aptitudeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/questions', protect, getQuestions);
router.post('/questions', protect, authorize('admin', 'college_admin'), createQuestion);
router.post('/submit', protect, submitAptitude);

router.get('/categories', protect, getCategories);
router.post('/categories', protect, authorize('admin', 'college_admin'), createCategory);
router.delete('/categories/:id', protect, authorize('admin', 'college_admin'), deleteCategory);
router.delete('/questions/:id', protect, authorize('admin', 'college_admin'), deleteQuestion);

export default router;
