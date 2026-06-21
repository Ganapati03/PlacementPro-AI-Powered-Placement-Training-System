import express from 'express';
const router = express.Router();
import { getJobs, getCompanyJobs, createJob, applyJob, getJobApplicants, getCompanyApplications, updateApplicationStatus, updateJob, deleteJob } from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/', protect, getJobs);
router.get('/company', protect, authorize('company_admin'), getCompanyJobs);
router.get('/applications/company', protect, authorize('company_admin'), getCompanyApplications); // New route
router.post('/', protect, authorize('admin', 'college_admin', 'company_admin'), createJob);
router.post('/:id/apply', protect, applyJob);
router.get('/:id/applicants', protect, authorize('admin', 'company_admin'), getJobApplicants);
router.put('/applications/:id/status', protect, authorize('admin', 'company_admin'), updateApplicationStatus);
router.put('/:id', protect, authorize('admin', 'company_admin'), updateJob);
router.delete('/:id', protect, authorize('admin', 'company_admin'), deleteJob);

export default router;
