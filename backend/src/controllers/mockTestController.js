import asyncHandler from 'express-async-handler';
import MockTest from '../models/MockTest.js';
import TestAttempt from '../models/TestAttempt.js';

// @desc    Get all mock tests
// @route   GET /api/mock-tests
const getMockTests = asyncHandler(async (req, res) => {
    const tests = await MockTest.find({ isActive: true })
        .populate('sections.codingQuestions')
        .populate('sections.aptitudeQuestions');
    res.json(tests);
});

// @desc    Start technical test
// @route   POST /api/mock-tests/:id/start
const startTest = asyncHandler(async (req, res) => {
    const test = await MockTest.findById(req.params.id);
    if (!test) {
        res.status(404);
        throw new Error('Test not found');
    }

    const attempt = await TestAttempt.create({
        student: req.user.id,
        mockTest: test._id,
        startTime: Date.now(),
        status: 'In Progress'
    });

    res.json(attempt);
});

// @desc    Submit full test
// @route   POST /api/mock-tests/:id/submit
const submitTest = asyncHandler(async (req, res) => {
    // Logic to grade MCQs and finalize coding submission references
    // req.body should contain answers
    const { attemptId, answers } = req.body; 
    
    const attempt = await TestAttempt.findById(attemptId);
    if (!attempt) {
        res.status(404);
        throw new Error('Attempt not found');
    }

    attempt.endTime = Date.now();
    attempt.status = 'Completed';
    // Calculate Score logic here...
    attempt.score = 50; // Dummy
    
    await attempt.save();
    res.json(attempt);
});


import CodingQuestion from '../models/CodingQuestion.js';

// @desc    Create a new mock test
// @route   POST /api/mock-tests
const createTest = asyncHandler(async (req, res) => {
    let { title, type, duration, sections, targetAudience } = req.body;

    // Process sections to create questions if they are provided as objects
    if (sections && Array.isArray(sections)) {
        for (let i = 0; i < sections.length; i++) {
            const section = sections[i];
            
            // Handle Coding Questions
            if (section.sectionType === 'Coding' && section.codingQuestions && section.codingQuestions.length > 0) {
                const questionIds = [];
                for (const q of section.codingQuestions) {
                    if (typeof q === 'object' && q.title) { // Check if it's a question object, not an ID
                         const newQ = await CodingQuestion.create({
                             title: q.title,
                             description: q.description,
                             inputFormat: q.inputFormat,
                             outputFormat: q.outputFormat,
                             constraints: q.constraints,
                             sampleInput: q.sampleInput,
                             sampleOutput: q.sampleOutput,
                             difficulty: q.difficulty || 'Medium',
                             topic: q.topic || 'General'
                         });
                         questionIds.push(newQ._id);
                    } else {
                        questionIds.push(q); // Assume it's already an ID
                    }
                }
                sections[i].codingQuestions = questionIds;
            }
            
            // Future: Handle Aptitude Questions similarly
        }
    }

    const test = await MockTest.create({
        title,
        type,
        duration,
        sections,
        targetAudience, // Saved to DB
        createdBy: req.user.id
    });

    res.status(201).json(test);
});

export { getMockTests, startTest, submitTest, createTest };

