
import express from 'express';
import { protect } from '../middleware/authMiddleware.js'; // Assuming this exists
import {
    createInterview,
    getInterviewsAdmin,
    getInterviewsStudent,
    startAttempt,
    generateQuestion,
    submitInterview,
    logProctorEvent,
    getAttemptResult,
    attemptAction,
    deleteInterview
} from '../controllers/mockInterviewController.js';

const router = express.Router();

router.use(protect); // All routes protected

// Admin Routes
router.post('/create', createInterview);
router.get('/admin/list', getInterviewsAdmin);
router.put('/attempt/:id/action', attemptAction);
router.delete('/:id', deleteInterview); // Add delete route

// Student Routes
router.get('/student/list', getInterviewsStudent);
router.post('/:id/start', startAttempt);
router.post('/generate-question', generateQuestion); // AI Interaction
router.post('/:id/submit', submitInterview);
router.get('/attempt/:id', getAttemptResult);

// Shared/System
router.post('/proctor', logProctorEvent);

export default router;
