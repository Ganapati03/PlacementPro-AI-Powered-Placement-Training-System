import express from 'express';
const router = express.Router();
import { getJobs, createJob } from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/', protect, getJobs);
router.post('/', protect, authorize('admin'), createJob);

export default router;
