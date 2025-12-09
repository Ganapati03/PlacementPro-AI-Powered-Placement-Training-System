import express from 'express';
const router = express.Router();
import { generateAIContent } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/generate', protect, generateAIContent);

export default router;
