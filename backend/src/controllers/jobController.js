import asyncHandler from 'express-async-handler';
import Job from '../models/Job.js';

// @desc    Get all jobs
// @route   GET /api/jobs
const getJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find().sort({ posted: -1 });
  res.json(jobs);
});

// @desc    Create job (Admin)
// @route   POST /api/jobs
const createJob = asyncHandler(async (req, res) => {
    const job = await Job.create(req.body);
    res.status(201).json(job);
});

export { getJobs, createJob };
