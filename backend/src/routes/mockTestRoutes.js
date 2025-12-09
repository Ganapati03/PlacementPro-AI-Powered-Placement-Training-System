import express from 'express';
const router = express.Router();
import { getMockTests, startTest, submitTest, createTest } from '../controllers/mockTestController.js';
import { protect } from '../middleware/authMiddleware.js';

router.get('/', protect, getMockTests);
router.post('/', protect, createTest);
router.post('/:id/start', protect, startTest);
router.post('/:id/submit', protect, submitTest);

export default router;
