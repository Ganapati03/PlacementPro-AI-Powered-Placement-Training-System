import express from 'express';
const router = express.Router();
import { uploadResume, getResumeHistory, getResumeAnalysis, deleteResume } from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';

import multer from 'multer';

// Use memory storage for resumes to allow parsing before upload
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', protect, upload.single('resume'), uploadResume);
router.get('/history', protect, getResumeHistory);
router.get('/:id', protect, getResumeAnalysis);
router.delete('/:id', protect, deleteResume);

export default router;

