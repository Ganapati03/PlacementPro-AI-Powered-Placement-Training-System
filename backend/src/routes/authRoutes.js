import express from 'express';
const router = express.Router();
import {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  googleLogin,
  githubLogin,
  completeProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleLogin);
router.post('/github', githubLogin);
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getMe);
router.post('/complete-profile', protect, completeProfile);

export default router;
