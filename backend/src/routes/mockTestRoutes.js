import express from 'express';
const router = express.Router();
import { getMockTests, startTest, submitTest, createTest } from '../controllers/mockTestController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/', protect, getMockTests);
router.post('/', protect, authorize('admin', 'college_admin'), createTest);
router.post('/:id/start', protect, startTest); // Students start tests
router.post('/:id/submit', protect, submitTest); // Students submit tests

export default router;
