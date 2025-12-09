import asyncHandler from 'express-async-handler';
import CodingQuestion from '../models/CodingQuestion.js';
import Submission from '../models/Submission.js';
import axios from 'axios';

// Helper to run code using Piston
async function runSingleTest(language, code, input) {
  try {
    const res = await axios.post("https://emkc.org/api/v2/piston/execute", {
      language,
      version: "*",
      files: [{ content: code }],
      stdin: input
    });
    return res.data.run.stdout || res.data.run.stderr || ""; // Return stdout or stderr if failed
  } catch (error) {
    console.error("Piston Error:", error.message);
    return "Error Executing Code";
  }
}

// @desc    Get all coding questions
// @route   GET /api/coding/questions
const getQuestions = asyncHandler(async (req, res) => {
  const questions = await CodingQuestion.find();
  res.status(200).json(questions);
});

// @desc    Get single question
// @route   GET /api/coding/questions/:id
const getQuestionById = asyncHandler(async (req, res) => {
  const question = await CodingQuestion.findById(req.params.id);
  if (!question) {
    res.status(404);
    throw new Error('Question not found');
  }
  res.status(200).json(question);
});

// @desc    Create question (Admin)
// @route   POST /api/coding/questions
const createQuestion = asyncHandler(async (req, res) => {
  const question = await CodingQuestion.create(req.body);
  res.status(201).json(question);
});

// @desc    Run generic code with provided test cases
// @route   POST /api/coding/run
const runCode = asyncHandler(async (req, res) => {
  const { language, code, testcases } = req.body;
  let results = [];

  // If no testcases provided, maybe run once with empty input? 
  // But user spec says request body has testcases.
  // We'll assume testcases array is present.
  
  const cases = testcases || [{ input: "", output: "" }];

  for (const tc of cases) {
    const output = await runSingleTest(language, code, tc.input);

    results.push({
      input: tc.input,
      expected: tc.output ? tc.output.trim() : "",
      received: output.trim(),
      passed: output.trim() === (tc.output ? tc.output.trim() : "")
    });
  }

  res.json({ results });
});

// @desc    Submit code for execution
// @route   POST /api/coding/questions/:id/submit
const submitCode = asyncHandler(async (req, res) => {
  const { code, language } = req.body;
  const questionId = req.params.id;
  
  const question = await CodingQuestion.findById(questionId);
  if (!question) {
      res.status(404);
      throw new Error('Question not found');
  }

  // Combine sample and hidden cases for full evaluation
  let allTestCases = [];
  if (question.sampleInput && question.sampleOutput) {
      allTestCases.push({ input: question.sampleInput, output: question.sampleOutput });
  }
  if (question.hiddenTestCases && question.hiddenTestCases.length > 0) {
      allTestCases = allTestCases.concat(question.hiddenTestCases);
  }

  // If no cases defined, create a dummy one
  if (allTestCases.length === 0) {
      allTestCases.push({ input: "", output: "" });
  }

  let results = [];
  let passedCount = 0;

  for (const tc of allTestCases) {
    const output = await runSingleTest(language, code, tc.input);
    const passed = output.trim() === tc.output.trim();
    
    if (passed) passedCount++;

    results.push({
      input: tc.input, // Ideally hide this for hidden cases in response?
      expected: tc.output.trim(), // Hide?
      received: output.trim(),
      passed
    });
  }

  const status = passedCount === allTestCases.length ? 'Accepted' : 'Wrong Answer';

  // Save submission
  const submission = await Submission.create({
      student: req.user.id,
      codingQuestion: questionId,
      code,
      language,
      status: status,
      output: results[0] ? results[0].received : "", // Store 1st output
      casesPassed: passedCount,
      totalCases: allTestCases.length
  });

  res.json({
      submissionId: submission._id,
      status,
      totalCases: allTestCases.length,
      casesPassed: passedCount,
      results // Sending detailed results (careful with hidden cases if we want to be strict, but for training platform it's often fine)
  });
});

export { getQuestions, getQuestionById, createQuestion, runCode, submitCode };
