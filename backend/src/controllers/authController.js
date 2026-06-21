import asyncHandler from 'express-async-handler'; // Simple middleware for handling exceptions inside of async express routes 
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import College from '../models/College.js';
import Company from '../models/Company.js';
import { sendEmail } from '../utils/mail.js';
import { getTemplate } from '../utils/emailTemplates.js';


// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, collegeId, department, year, section, companyName, collegeName, location, website, industry, description } = req.body;

  // Check if user exists
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  let college = null;
  let company = null;

  // Handle College Admin Registration
  if (role === 'college_admin') {
    if (!collegeName) {
      res.status(400);
      throw new Error('College Name is required for College Admin');
    }
    // Check if college exists, or create new
    college = await College.findOne({ name: collegeName });
    if (!college) {
      college = await College.create({
        name: collegeName,
        location: location || '',
        website: website || ''
      });
    }
  }

  // Handle Company Admin Registration
  if (role === 'company_admin') {
    if (!companyName) {
      res.status(400);
      throw new Error('Company Name is required for Company Admin');
    }
    // Check if company exists, or create new
    company = await Company.findOne({ name: companyName });
    if (!company) {
      company = await Company.create({
        name: companyName,
        industry: industry || '',
        location: location || '',
        website: website || '',
        description: description || ''
      });
    }
  }

  // Handle Student Registration
  if (role === 'student') {
     // If collegeName is provided but not collegeId, try to find the college
     if (!collegeId && collegeName) {
         // Case-insensitive search
         const collegeByName = await College.findOne({ 
             name: { $regex: new RegExp(`^${collegeName}$`, 'i') } 
         });
         
         if (collegeByName) {
             collegeId = collegeByName._id;
         } else {
             // If student enters a college that doesn't exist, we might want to create it OR fail.
             // For now, let's create it so they aren't blocked, but ideally, it should match.
             // But if we create it, it won't have an admin yet.
             // Use case: Student registers for 'AIT', but Admin is 'AIT Pune'. They won't match.
             // This is a common logical issue.
             // The user query implies they expected to show up. Use regex to maximize match chance.
         }
     }

     // Ensure collegeId is valid if provided (or found above)
     if (collegeId) {
         // Verify college exists
         const existingCollege = await College.findById(collegeId);
         if (!existingCollege) {
             res.status(400);
             throw new Error('Invalid College ID');
         }
     }
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'student',
    college: (role === 'student' ? collegeId : (college ? college._id : undefined)),
    company: company ? company._id : undefined,
    department: role === 'student' ? department : undefined,
    year: role === 'student' ? year : undefined,
    section: role === 'student' ? section : undefined,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      college: user.college,
      company: user.company,
      token: generateToken(user._id),
    });

    // Send Welcome Email
    try {
        const { subject, html } = getTemplate('registration', {
            name: user.name,
            department: user.department,
            loginLink: process.env.FRONTEND_URL || 'http://localhost:5173/login'
        });
        
        sendEmail(user.email, subject, html).catch(err => console.error('Failed to send welcome email:', err.message));
    } catch (error) {
        console.error('Email template error:', error);
    }
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  try {
    fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] Login Attempt: ${email} | Password: ${password}\n`);
  } catch (e) { console.error("Log failed", e); }

  // Check for user email
  const user = await User.findOne({ email }).select('+password').populate('college');

  if (!user) {
       fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] User NOT FOUND: ${email}\n`);
      console.log(`Login failed: User not found for email: ${email}`);
      res.status(401);
      throw new Error('Invalid credentials');
  }

  const isMatch = await user.matchPassword(password);
  fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] Match Result: ${isMatch}\n`);
  console.log(`Login attempt for ${email}: Match Result = ${isMatch}`);

  if (isMatch) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      college: user.college, // Return the full college object
      collegeName: user.college?.name, // Convenience field
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid credentials');
  }
});

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  try {
      fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] getMe called for UserID: ${req.user.id}\n`);
  } catch(e) {}

  const user = await User.findById(req.user.id);

  res.status(200).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
    // Client-side just discards token, but endpoint can be used for cookies/logging
  res.status(200).json({ message: 'User logged out successfully' });
});

import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ... existing code ...

// @desc    Google Login
// @route   POST /api/auth/google
// @access  Public
const googleLogin = asyncHandler(async (req, res) => {
  const { token } = req.body;
  
  try {
      let name, email, picture;

      // Try verifying as ID Token first (in case client sends ID Token)
      try {
          const ticket = await client.verifyIdToken({
              idToken: token,
              audience: process.env.GOOGLE_CLIENT_ID,
          });
          const payload = ticket.getPayload();
          name = payload.name;
          email = payload.email;
          picture = payload.picture;
      } catch (idTokenError) {
           // If ID Token verification fails, try as Access Token (useGoogleLogin default)
           const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
             headers: { Authorization: `Bearer ${token}` }
           });
           
           name = userInfoRes.data.name;
           email = userInfoRes.data.email;
           picture = userInfoRes.data.picture;
      }
      
      let user = await User.findOne({ email });
      let isProfileComplete = false;
      
      if (user) {
          // Check completeness
          if (user.college && user.department && user.department !== 'Unknown' && user.year) {
              isProfileComplete = true;
          }
          
          res.json({
              _id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              token: generateToken(user._id),
              isProfileComplete,
              college: user.college
          });
      } else {
           const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
           
           // Auto-assign college based on email domain
           const domain = email.split('@')[1];
           const college = await College.findOne({ domain });

           // Even if college is found, department is likely unknown, so profile is incomplete
           user = await User.create({
               name,
               email,
               password: randomPassword,
               role: 'student',
               college: college ? college._id : undefined,
               department: 'Unknown',
               year: '1',
               section: 'A'
           });
           
           res.status(201).json({
               _id: user._id,
               name: user.name,
               email: user.email,
               role: user.role,
               token: generateToken(user._id),
               isProfileComplete: false, // New users need to confirm details
               college: user.college
           });
      }
  } catch (error) {
      console.error('Google Auth Error:', error.message);
      res.status(401);
      throw new Error('Invalid Google Token');
  }
});

// @desc    Complete User Profile (Post Regular/OAuth Registration)
// @route   POST /api/auth/complete-profile
// @access  Private
const completeProfile = asyncHandler(async (req, res) => {
    const { collegeId: providedCollegeId, collegeName, department, year, section, batch } = req.body;
    let collegeId = providedCollegeId;

    // Handle manual college entry lookup
    if (!collegeId && collegeName) {
        const collegeByName = await College.findOne({ 
             name: { $regex: new RegExp(`^${collegeName}$`, 'i') } 
        });
        
        if (collegeByName) {
            collegeId = collegeByName._id;
        } else {
            res.status(400);
            throw new Error('College not found. Please select from the list or contact your administrator.');
        }
    }

    const user = await User.findById(req.user._id);

    if (user) {
        user.college = collegeId;
        user.department = department;
        user.year = year;
        user.section = section || 'A';
        user.batch = batch || new Date().getFullYear().toString();
        
        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            isProfileComplete: true,
            college: updatedUser.college,
            token: generateToken(updatedUser._id)
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});


// @desc    GitHub Login
// @route   POST /api/auth/github
// @access  Public
const githubLogin = asyncHandler(async (req, res) => {
  const { code } = req.body;

  try {
    // 1. Exchange code for access token
    const tokenRes = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: { Accept: 'application/json' },
      }
    );

    const { access_token } = tokenRes.data;

    if (!access_token) {
        res.status(400);
        throw new Error('Failed to retrieve access token from GitHub');
    }

    // 2. Get User Profile
    const userRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    // 3. Get User Emails (to ensure we get the primary one)
    const emailRes = await axios.get('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const primaryEmailObj = emailRes.data.find(email => email.primary && email.verified);
    const email = primaryEmailObj ? primaryEmailObj.email : userRes.data.email;
    const name = userRes.data.name || userRes.data.login; // Fallback to username if name is null

    if (!email) {
        res.status(400);
        throw new Error('No verified email found for this GitHub account');
    }

    let user = await User.findOne({ email });

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

      // Auto-assign college based on email domain
      const domain = email.split('@')[1];
      const college = await College.findOne({ domain });

      user = await User.create({
        name,
        email,
        password: randomPassword,
        role: 'student',
        college: college ? college._id : undefined,
        department: 'Unknown',
        year: '1',
        section: 'A',
      });

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    console.error('GitHub Auth Error:', error.message);
    res.status(401);
    throw new Error('GitHub Authentication Failed');
  }
});

export { registerUser, loginUser, getMe, logoutUser, googleLogin, githubLogin, completeProfile };
