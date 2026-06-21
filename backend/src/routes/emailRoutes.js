import express from 'express';
import { sendNotification, sendBulkEmail } from '../controllers/emailController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// General notification endpoint
router.post('/send', protect, sendNotification);

// Bulk email endpoint
router.post('/send-bulk', protect, sendBulkEmail);

export default router;
