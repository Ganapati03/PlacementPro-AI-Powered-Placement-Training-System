import asyncHandler from 'express-async-handler';
import AptitudeQuestion from '../models/AptitudeQuestion.js';

// @desc    Get all aptitude questions
// @route   GET /api/aptitude/questions
import AptitudeCategory from '../models/AptitudeCategory.js';

// @desc    Get all aptitude questions
// @route   GET /api/aptitude/questions
const getQuestions = asyncHandler(async (req, res) => {
    const { category } = req.query;
    let query = {};
    if (category) {
        query.category = category;
    }
    const questions = await AptitudeQuestion.find(query);
    res.json(questions);
});

// @desc    Delete aptitude question
// @route   DELETE /api/aptitude/questions/:id
const deleteQuestion = asyncHandler(async (req, res) => {
    const question = await AptitudeQuestion.findById(req.params.id);

    if (question) {
        // Decrement count in category
        const category = await AptitudeCategory.findOne({ title: question.category });
        if (category && category.questions > 0) {
            category.questions = category.questions - 1;
            await category.save();
        }

        await question.deleteOne();
        res.json({ message: 'Question removed' });
    } else {
        res.status(404);
        throw new Error('Question not found');
    }
});

// @desc    Get all aptitude categories
// @route   GET /api/aptitude/categories
const getCategories = asyncHandler(async (req, res) => {
    const categories = await AptitudeCategory.find().sort({ title: 1 });
    res.json(categories);
});

// @desc    Create aptitude category
// @route   POST /api/aptitude/categories
const createCategory = asyncHandler(async (req, res) => {
    const { title, description, iconName } = req.body;
    
    const categoryExists = await AptitudeCategory.findOne({ title });
    if (categoryExists) {
        res.status(400);
        throw new Error('Category already exists');
    }

    const category = await AptitudeCategory.create({
        title,
        description,
        iconName,
        topics: 0,
        questions: 0
    });
    res.status(201).json(category);
});

// @desc    Delete aptitude category
// @route   DELETE /api/aptitude/categories/:id
const deleteCategory = asyncHandler(async (req, res) => {
    const category = await AptitudeCategory.findById(req.params.id);
    if (!category) {
        res.status(404);
        throw new Error('Category not found');
    }
    
    // Also delete associated questions? Or prevent delete?
    // For now, simple delete
    await category.deleteOne();
    res.json({ message: 'Category removed' });
});

// @desc    Create aptitude question
// @route   POST /api/aptitude/questions
const createQuestion = asyncHandler(async (req, res) => {
    const { category } = req.body;
    
    // Check if category exists either by name (as sent from frontend) or ID
    // Frontend sends category TITLE right now based on existing logic
    // We should try to find the category object and update count
    
    const catObj = await AptitudeCategory.findOne({ title: category });
    
    const question = await AptitudeQuestion.create(req.body);
    
    if (catObj) {
        catObj.questions = (catObj.questions || 0) + 1;
        await catObj.save();
    }
    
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

export { getQuestions, createQuestion, submitAptitude, getCategories, createCategory, deleteCategory, deleteQuestion };
