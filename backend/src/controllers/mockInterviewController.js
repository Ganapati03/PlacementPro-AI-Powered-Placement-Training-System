import MockInterview from '../models/MockInterview.js';
import InterviewAttempt from '../models/InterviewAttempt.js';
import User from '../models/User.js';
import ProctorLog from '../models/ProctorLog.js';
import { generateContent } from '../utils/gemini.js';
import asyncHandler from 'express-async-handler';

// Wrapper to match existing logic if needed, or just use generateContent directly
const queryGemini = async (prompt) => {
    return await generateContent(prompt, 'text');
};

// @desc    Create a new Mock Interview (College Admin)
// @route   POST /api/interviews
// @access  Private (College Admin)
export const createInterview = asyncHandler(async (req, res) => {
    const { title, description, domains, duration, targetAudience, proctoringConfig } = req.body;

    // Verify user is college admin
    if (req.user.role !== 'college_admin') {
        res.status(403);
        throw new Error('Not authorized to access this resource');
    }

    const interview = await MockInterview.create({
        title,
        description,
        domains,
        duration,
        targetAudience,
        proctoringConfig,
        createdBy: req.user._id,
        college: req.user.college, // Assuming user has college ID populate/auth middleware
        status: 'Published' // Or Draft default
    });

    res.status(201).json(interview);
});

// @desc    Get all interviews for a college (Admin view)
// @route   GET /api/interviews/admin
// @access  Private (College Admin)
export const getInterviewsAdmin = asyncHandler(async (req, res) => {
    if (req.user.role !== 'college_admin') {
        res.status(403);
        throw new Error('Not authorized');
    }
    const interviews = await MockInterview.find({ college: req.user.college }).sort('-createdAt');
    res.json(interviews);
});

// @desc    Get available interviews (Student view)
// @route   GET /api/interviews/student
// @access  Private (Student)
export const getInterviewsStudent = asyncHandler(async (req, res) => {
    const student = await User.findById(req.user._id);
    if (!student.college) {
        res.status(400);
        throw new Error("Student not assigned to a college");
    }

    // Find interviews from student's college that match department/year or are 'all'
    const query = {
        college: student.college,
        status: 'Published',
        $or: [
            { "targetAudience.department": { $size: 0 } }, // Empty means all
            { "targetAudience.department": student.department }
        ]
        // Add year logic if needed
    };

    const interviews = await MockInterview.find(query).sort('-createdAt');
    // Also attach attempt status? Complex but nice.
    res.json(interviews);
});

// @desc    Start an interview attempt
// @route   POST /api/interviews/:id/start
// @access  Private (Student)
export const startAttempt = asyncHandler(async (req, res) => {
    const interviewId = req.params.id;
    const studentId = req.user._id;

    // Check if open attempt exists
    const existing = await InterviewAttempt.findOne({ 
        interview: interviewId, 
        student: studentId,
        status: { $in: ['Pending', 'In Progress'] }
    });

    if (existing) {
        return res.json(existing);
    }

    // Create new attempt
    const attempt = await InterviewAttempt.create({
        interview: interviewId,
        student: studentId,
        startTime: new Date(),
        status: 'In Progress'
    });

    res.status(201).json(attempt);
});

// @desc    Generate next AI question based on context
// @route   POST /api/interviews/generate-question
// @access  Private
export const generateQuestion = asyncHandler(async (req, res) => {
    const { attemptId, lastAnswer } = req.body;
    
    const attempt = await InterviewAttempt.findById(attemptId).populate('interview');
    if (!attempt) {
        res.status(404);
        throw new Error('Attempt not found');
    }

    // Save user answer to transcript
    if (lastAnswer) {
        attempt.transcript.push({ sender: 'User', message: lastAnswer, timestamp: new Date() });
    }

    // Generate Question via Gemini
    const prompt = `
        You are an expert interviewer conducting a "${attempt.interview.title}".
        
        Interview Context:
        - Role/Topics: ${attempt.interview.domains.join(', ')}
        - Level/Description: ${attempt.interview.description}
        - Candidate: College Student
        
        Interview Goal: Assess technical proficiency in ${attempt.interview.domains.join(', ')} and soft skills.
        
        Previous Conversation History:
        ${JSON.stringify(attempt.transcript.map(t => `${t.sender}: ${t.message}`).slice(-6))}
        
        Your Task:
        1. Verify the candidate's last answer (if any). If it was vague or incorrect, ask a follow-up clarification.
        2. If the answer was good, move to the next logical question based on the '${attempt.interview.title}' context.
        3. STRICTLY stay within the scope of: ${attempt.interview.domains.join(', ')}.
        
        Constraint: Output ONLY the next question text. Be professional but encouraging.
    `;

    try {
        // Use the centralized utility
        const aiQuestion = await queryGemini(prompt);

        attempt.transcript.push({ sender: 'AI', message: aiQuestion, timestamp: new Date() });
        await attempt.save();

        res.json({ question: aiQuestion });
    } catch (error) {
        console.error("Gemini API Error in generateQuestion:", error);
        res.status(500).json({ 
            message: "Failed to generate question from AI",
            error: error.message 
        });
    }
});

// @desc    Submit Interview & Trigger Evaluation
// @route   POST /api/interviews/:id/submit
// @access  Private
export const submitInterview = asyncHandler(async (req, res) => {
    const { attemptId } = req.body;
    const attempt = await InterviewAttempt.findById(attemptId).populate('interview');
    
    if (!attempt) {
        res.status(404);
        throw new Error("Attempt not found");
    }

    attempt.status = 'Completed';
    attempt.endTime = new Date();
    
    // Trigger AI Evaluation
    const transcriptText = attempt.transcript.map(t => `${t.sender}: ${t.message}`).join('\n');
    
    const prompt = `
        Evaluate this interview transcript for a ${attempt.interview.domains.join(', ')} role.
        Transcript:
        ${transcriptText}

        Provide a JSON output with the following fields:
        - overallScore (0-100)
        - technicalAccuracy (0-100)
        - communicationSkills (0-100)
        - confidence (0-100)
        - feedback (Detailed summary)
        - strengths (Array of strings)
        - weaknesses (Array of strings)
        
        RETURN ONLY RAW JSON.
    `;

    try {
        const text = await queryGemini(prompt);
        
        // Robust JSON extraction
        let jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const start = jsonString.indexOf('{');
        const end = jsonString.lastIndexOf('}');
        
        if (start !== -1 && end !== -1) {
            jsonString = jsonString.substring(start, end + 1);
        }

        const evalData = JSON.parse(jsonString);
        attempt.evaluation = evalData;
        attempt.status = 'Evaluated';
    } catch (error) {
        console.error("AI Evaluation Failed:", error);
        // Fallback: Status completed but pending evaluation
        attempt.status = 'Completed'; 
        attempt.evaluation = { feedback: "AI Evaluation Pending or Failed. Please review transcript manually." };
    }

    await attempt.save();
    res.json(attempt);
});

// @desc    Log Proctor Event
// @route   POST /api/interviews/proctor
// @access  Private
export const logProctorEvent = asyncHandler(async (req, res) => {
    const { attemptId, action, details, imageUrl } = req.body;
    
    const attempt = await InterviewAttempt.findById(attemptId);
    if (!attempt) {
        res.status(404);
         throw new Error("Attempt not found");
    }

    const log = await ProctorLog.create({
        student: req.user._id,
        examId: attempt.interview, // Point to Interview definition
        examType: 'MockInterview',
        logs: [{ action, details, imageUrl }]
    });
    
    // Add ref to attempt
    attempt.proctorLogs.push(log._id);
    attempt.violationCount += 1;
    if (attempt.violationCount > 3) {
        attempt.isFlagged = true;
    }
    await attempt.save();

    res.json({ success: true, violationCount: attempt.violationCount });
});

// @desc    Get Attempt Results (Student/Admin)
// @route   GET /api/interviews/attempt/:id
// @access  Private
export const getAttemptResult = asyncHandler(async (req, res) => {
    const attempt = await InterviewAttempt.findById(req.params.id)
        .populate('interview')
        .populate('student', 'name email');
    
    // Security check: Only own attempt or admin
    if (req.user.role !== 'college_admin' && attempt.student._id.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('Not authorized');
    }

    res.json(attempt);
});

// @desc    Admin Action on Attempt (Approve/Reject)
// @route   PUT /api/interviews/attempt/:id/action
// @access  Private (Admin)
export const attemptAction = asyncHandler(async (req, res) => {
    const { status, comments } = req.body; // status: Approved | Rejected
    
    if (req.user.role !== 'college_admin') {
        res.status(403);
        throw new Error('Not authorized');
    }

    const attempt = await InterviewAttempt.findById(req.params.id);
    if (!attempt) {
        res.status(404);
        throw new Error("Attempt not found");
    }

    attempt.adminApprovalStatus = status;
    attempt.adminComments = comments;
    await attempt.save();

    res.json(attempt);
});

// @desc    Delete Mock Interview
// @route   DELETE /api/interviews/:id
// @access  Private (College Admin)
export const deleteInterview = asyncHandler(async (req, res) => {
    const interview = await MockInterview.findById(req.params.id);

    if (!interview) {
        res.status(404);
        throw new Error('Interview not found');
    }

    // Verify ownership
    if (interview.college.toString() !== req.user.college.toString()) {
        res.status(403);
        throw new Error('Not authorized to delete this interview');
    }

    await MockInterview.findByIdAndDelete(req.params.id);

    res.json({ message: 'Interview removed' });
});
