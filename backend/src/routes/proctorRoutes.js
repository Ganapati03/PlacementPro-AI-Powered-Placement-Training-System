import express from 'express';
const router = express.Router();
import { logProctorEvent } from '../controllers/proctorController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/log', protect, logProctorEvent);

export default router;
