import express from 'express';
const router = express.Router();
import { uploadMaterial, getMaterials } from '../controllers/materialController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.get('/', protect, getMaterials);
router.post('/', protect, authorize('admin'), uploadMaterial);

export default router;
