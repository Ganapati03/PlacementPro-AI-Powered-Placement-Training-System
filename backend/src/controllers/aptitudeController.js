import asyncHandler from 'express-async-handler';
import AptitudeQuestion from '../models/AptitudeQuestion.js';

// @desc    Get all aptitude questions
// @route   GET /api/aptitude/questions
const getQuestions = asyncHandler(async (req, res) => {
    const questions = await AptitudeQuestion.find();
    res.json(questions);
});

// @desc    Create aptitude question
// @route   POST /api/aptitude/questions
const createQuestion = asyncHandler(async (req, res) => {
    const question = await AptitudeQuestion.create(req.body);
    res.status(201).json(question);
});

// @desc    Submit aptitude answers (Simple generic submit if not part of mock test)
// @route   POST /api/aptitude/submit
const submitAptitude = asyncHandler(async (req, res) => {
    const { answers } = req.body; // [{ questionId, selectedOption }]
    let score = 0;
    
    // Logic to calculate score
    // In real app, fetch all questions and compare
    // Simplified:
    res.json({ message: "Submission received", score: "Calculated in MockTest usually" });
});

export { getQuestions, createQuestion, submitAptitude };
