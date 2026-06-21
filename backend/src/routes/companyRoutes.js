import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getCompanyStats, postJob, getCompanyJobs, getCompanyApplicants, searchStudents, updateApplicationStatus, getAllCompanies, sendCompanyBulkEmail, shortlistStudent } from '../controllers/companyController.js';

const router = express.Router();

router.get('/', protect, getAllCompanies);
router.get('/stats', protect, getCompanyStats);
router.post('/jobs', protect, postJob);
router.get('/applicants', protect, getCompanyApplicants);
router.put('/applications/:id', protect, updateApplicationStatus);
router.get('/students', protect, searchStudents);
router.post('/email', protect, sendCompanyBulkEmail);

router.post('/email', protect, sendCompanyBulkEmail);
router.post('/shortlist', protect, shortlistStudent);

export default router;
