import asyncHandler from 'express-async-handler';
import Resume from '../models/Resume.js';
import { generateContent } from '../utils/gemini.js';
import fs from 'fs';
import { PDFParse } from 'pdf-parse';

// Helper to upload buffer to Cloudinary with better error handling and timeout
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        // Optional safety timeout so we don't hang forever
        const timeout = setTimeout(() => {
            const err = new Error('Cloudinary upload timeout');
            err.name = 'TimeoutError';
            reject(err);
        }, 60000); // 60s

        import('../utils/cloudinary.js')
            .then(({ cloudinary }) => {
                const stream = cloudinary.uploader.upload_stream(
                    { 
                        folder: 'placement-portal',
                        // PDFs should be treated as raw/binary assets for reliability
                        resource_type: 'raw',
                        format: 'pdf',
                    },
                    (error, result) => {
                        clearTimeout(timeout);
                        if (error) {
                            return reject(error);
                        }
                        resolve(result);
                    }
                );

                stream.end(buffer);
            })
            .catch((err) => {
                clearTimeout(timeout);
                reject(err);
            });
    });
};

// Helper function to extract text from PDF Buffer
const extractTextFromPDF = async (buffer) => {
    try {
        const parser = new PDFParse({ data: buffer });
        const textResult = await parser.getText();
        // parser.destroy(); // Optional cleanup
        return textResult.text;
    } catch (error) {
        console.error('Error parsing PDF:', error);
        throw new Error('Failed to parse PDF file');
    }
};

// @desc    Upload and analyze resume
// @route   POST /api/resume/upload
const uploadResume = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('No file uploaded');
    }

    try {
        // Extract text from PDF Buffer
        // Note: req.file is now in memory, so req.file.buffer exists.
        if (!req.file.buffer) {
             throw new Error('File upload failed (no buffer)');
        }
        
        const resumeText = await extractTextFromPDF(req.file.buffer);
        
        // Upload to Cloudinary
        console.log('Uploading resume to Cloudinary...');
        const cloudinaryResult = await uploadToCloudinary(req.file.buffer);
        const fileUrl = cloudinaryResult.secure_url;
        console.log('Resume uploaded:', fileUrl);

        // Create comprehensive prompt for Gemini AI
        const prompt = `You are an expert ATS (Applicant Tracking System) resume analyzer. Analyze the following resume text and provide a comprehensive evaluation.

Resume Text:
${resumeText}

Please provide a detailed JSON response with the following structure:
{
  "atsScore": <number between 0-100>,
  "contentScore": <number between 0-100>,
  "formatScore": <number between 0-100>,
  "keywordScore": <number between 0-100>,
  "strengths": [<array of 4-6 specific strengths found in the resume>],
  "improvements": [<array of 4-6 specific, actionable improvements>],
  "missingKeywords": [<array of 5-10 important keywords missing from the resume for tech roles>],
  "summary": "<brief 2-3 sentence summary of the resume's overall quality>"
}

Focus on:
- Technical skills and their relevance
- Project descriptions and quantifiable achievements
- Formatting and ATS compatibility
- Keywords for software engineering/tech roles
- Professional experience presentation
- Education and certifications

Be specific and actionable in your feedback.`;

        // Get AI analysis
        const analysisRaw = await generateContent(prompt, 'json');
        
        let analysis = {};
        try {
            const cleanJson = analysisRaw.replace(/```json/g, '').replace(/```/g, '').trim();
            analysis = JSON.parse(cleanJson);
        } catch (e) {
            console.error('Error parsing AI response:', e);
            // Fallback analysis
            analysis = {
                atsScore: 50,
                contentScore: 50,
                formatScore: 50,
                keywordScore: 50,
                strengths: ['Resume uploaded successfully'],
                improvements: ['Unable to generate detailed analysis. Please try again.'],
                missingKeywords: [],
                summary: 'Analysis could not be completed. Please try uploading again.'
            };
        }

        // Create resume record
        const resume = await Resume.create({
            student: req.user.id,
            fileUrl: fileUrl,
            fileName: req.file.originalname,
            rawText: resumeText,
            atsScore: analysis.atsScore,
            analysis: {
                contentScore: analysis.contentScore,
                formatScore: analysis.formatScore,
                keywordScore: analysis.keywordScore,
                strengths: analysis.strengths,
                improvements: analysis.improvements,
                missingKeywords: analysis.missingKeywords,
                summary: analysis.summary
            }
        });

        // Update User Profile with Resume Link and Score
        const User = (await import('../models/User.js')).default;
        await User.findByIdAndUpdate(req.user.id, { 
            resume: fileUrl,
            resumeScore: analysis.atsScore || 0
        });


        res.json({
            success: true,
            resume: {
                id: resume._id,
                fileName: resume.fileName,
                uploadDate: resume.uploadDate,
                atsScore: resume.atsScore,
                analysis: resume.analysis
            }
        });
    } catch (error) {
        // No local file cleanup needed for memory storage
        console.error("Resume Upload Error:", error);

        // Normalize Cloudinary timeout / network errors into a clear HTTP response
        if (error?.name === 'TimeoutError' || error?.http_code === 499) {
            return res.status(504).json({
                success: false,
                message: 'Resume upload timed out while contacting Cloudinary. Please try again with a stable connection or a smaller file.',
            });
        }

        if (error?.http_code) {
            return res.status(502).json({
                success: false,
                message: error.message || 'Resume upload failed due to an upstream service error.',
            });
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Unexpected error while uploading resume.',
        });
    }
});

// @desc    Get student's resume history
// @route   GET /api/resume/history
const getResumeHistory = asyncHandler(async (req, res) => {
    const resumes = await Resume.find({ student: req.user.id })
        .sort({ uploadDate: -1 })
        .select('-rawText')
        .limit(10);
    
    res.json({
        success: true,
        resumes
    });
});

// @desc    Get specific resume analysis
// @route   GET /api/resume/:id
const getResumeAnalysis = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);
    
    if (!resume) {
        res.status(404);
        throw new Error('Resume not found');
    }

    // Check if resume belongs to the user
    if (resume.student.toString() !== req.user.id) {
        res.status(403);
        throw new Error('Not authorized to access this resume');
    }

    res.json({
        success: true,
        resume: {
            id: resume._id,
            fileName: resume.fileName,
            uploadDate: resume.uploadDate,
            atsScore: resume.atsScore,
            analysis: resume.analysis
        }
    });
});

// @desc    Delete resume
// @route   DELETE /api/resume/:id
const deleteResume = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);
    
    if (!resume) {
        res.status(404);
        throw new Error('Resume not found');
    }

    // Check if resume belongs to the user
    if (resume.student.toString() !== req.user.id) {
        res.status(403);
        throw new Error('Not authorized to delete this resume');
    }

    // Delete file from filesystem
    try {
        if (fs.existsSync(resume.fileUrl)) {
            fs.unlinkSync(resume.fileUrl);
        }
    } catch (error) {
        console.error('Error deleting file:', error);
    }

    await resume.deleteOne();

    res.json({
        success: true,
        message: 'Resume deleted successfully'
    });
});

export { uploadResume, getResumeHistory, getResumeAnalysis, deleteResume };
