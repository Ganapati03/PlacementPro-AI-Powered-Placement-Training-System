import asyncHandler from 'express-async-handler';
import Resume from '../models/Resume.js';
import { generateContent } from '../utils/gemini.js';
import fs from 'fs';
import path from 'path';

// @desc    Upload resume
// @route   POST /api/resume/upload
const uploadResume = asyncHandler(async (req, res) => {
    // File is available in req.file
    const resume = await Resume.create({
        student: req.user.id,
        fileUrl: req.file.path,
        fileName: req.file.filename
    });
    res.json(resume);
});

// @desc    Analyze resume
// @route   POST /api/resume/analyze
const analyzeResume = asyncHandler(async (req, res) => {
    // In real app, extract text from PDF using pdf-parse or similar
    // For now we simulate or use a text if provided
    const { resumeId } = req.body;
    const resume = await Resume.findById(resumeId);
    
    // Logic to extract text from resume.fileUrl
    // const text = await extractTextFromPDF(resume.fileUrl);
    const text = "Sample resume text... Skills: React, Node.js...";

    const prompt = `Analyze this resume text for a software engineer role and return JSON with atsScore, missingKeywords (array), improvements (array). Text: ${text}`;
    
    const analysisRaw = await generateContent(prompt, 'json');
    // Parse json...
    let analysis = {};
    try {
         const cleanJson = analysisRaw.replace(/```json/g, '').replace(/```/g, '');
         analysis = JSON.parse(cleanJson);
    } catch(e) {
        analysis = { atsScore: 50, missingKeywords: [], improvements: [analysisRaw] };
    }

    resume.atsScore = analysis.atsScore;
    resume.analysis = analysis;
    await resume.save();

    res.json(resume);
});

export { uploadResume, analyzeResume };
