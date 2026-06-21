import express from 'express';
import { upload } from '../utils/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = express.Router();

// @desc    Upload profile picture
// @route   POST /api/upload/profile-picture
// @access  Private
router.post('/profile-picture', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const imageUrl = req.file.path;

    // Update user profile with new image URL specifically? 
    // Or just return the URL and let the frontend save it via update profile?
    // Let's update it here for convenience + return it.
    
    // Actually, keeping it decoupled is better sometimes, but for "Upload Profile Picture" action, 
    // updating the user record immediately makes sense.
    
    await User.findByIdAndUpdate(req.user._id, { profilePicture: imageUrl });

    res.json({
      success: true,
      message: 'Profile picture uploaded successfully',
      url: imageUrl
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Server error during upload' });
  }
});

// @desc    Upload resume
// @route   POST /api/upload/resume
// @access  Private
router.post('/resume', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const resumeUrl = req.file.path;
    
    // Note: User model has 'resume' field? Check User.js... it doesn't seem to have a specific 'resume' field in the snippet I saw!
    // It has 'skills', 'bio', etc. I should ADD 'resume' field to User model.
    // Wait, let's double check User.js content again.
    
    // User.js lines 49+: profilePicture, bio, phone, skills, githubLink, linkedinLink, placementStatus, isVerified.
    // NO 'resume' field! I must add it.
    
    await User.findByIdAndUpdate(req.user._id, { resume: resumeUrl });

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      url: resumeUrl
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Server error during upload' });
  }
});

export default router;
