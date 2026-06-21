import express from 'express';
import {
    getTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate
} from '../controllers/templateController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, authorize('admin', 'college_admin', 'company_admin'), getTemplates)
    .post(protect, authorize('admin', 'college_admin', 'company_admin'), createTemplate);

router.route('/:id')
    .put(protect, authorize('admin', 'college_admin', 'company_admin'), updateTemplate)
    .delete(protect, authorize('admin', 'college_admin', 'company_admin'), deleteTemplate);

export default router;
