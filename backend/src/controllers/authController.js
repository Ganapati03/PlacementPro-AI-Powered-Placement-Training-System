import asyncHandler from 'express-async-handler'; // Simple middleware for handling exceptions inside of async express routes 
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import fs from 'fs';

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
  const { name, email, password, role } = req.body;

  // Check if user exists
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'student', // Default to student
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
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
  const user = await User.findOne({ email }).select('+password');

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

export { registerUser, loginUser, getMe, logoutUser };
