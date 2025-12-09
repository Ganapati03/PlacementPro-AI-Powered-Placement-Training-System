import asyncHandler from 'express-async-handler';
import { generateContent } from '../utils/gemini.js';
import fs from 'fs';
import Submission from '../models/Submission.js';
import TestAttempt from '../models/TestAttempt.js';

// @desc    Generate content using AI
// @route   POST /api/ai/generate
// @access  Private (Student/Admin)
const generateAIContent = asyncHandler(async (req, res) => {
  const { mode, userPrompt, context } = req.body;
  const userId = req.user?._id;
  
  try {
      fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] AI Request: Mode=${mode} | Prompt=${userPrompt?.substring(0, 50)}...\n`);
  } catch(e) {}

  let prompt = "";
  let statsContext = "";

  // Fetch user stats for chat and analysis modes
  if (userId && ['chat', 'performance_analysis', 'mentorship'].includes(mode)) {
      try {
          const submissions = await Submission.find({ student: userId }).populate('codingQuestion', 'topic difficulty');
          const testAttempts = await TestAttempt.find({ student: userId });
          
          const totalSubmissions = submissions.length;
          const acceptedSubmissions = submissions.filter(s => s.status === 'Accepted').length;
          const codingSuccessRate = totalSubmissions > 0 ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(1) : 0;
          
          // Topic-wise analysis
          const topicStats = {};
          submissions.forEach(sub => {
              if (sub.codingQuestion && sub.codingQuestion.topic) {
                  const topic = sub.codingQuestion.topic;
                  if (!topicStats[topic]) topicStats[topic] = { total: 0, solved: 0 };
                  topicStats[topic].total++;
                  if (sub.status === 'Accepted') topicStats[topic].solved++;
              }
          });

          // Identify weak topics (success rate < 50%)
          const weakTopics = Object.entries(topicStats)
              .map(([topic, stats]) => ({
                  topic,
                  rate: (stats.solved / stats.total) * 100
              }))
              .filter(t => t.rate < 60)
              .sort((a, b) => a.rate - b.rate)
              .slice(0, 3)
              .map(t => `${t.topic} (${t.rate.toFixed(1)}%)`)
              .join(', ');

          const mockTestsTaken = testAttempts.length;
          const avgMockScore = mockTestsTaken > 0 
              ? (testAttempts.reduce((acc, curr) => acc + (curr.score || 0), 0) / mockTestsTaken).toFixed(1)
              : 0;

          statsContext = `
Student Profile & Context:
- Coding Problems Solved: ${acceptedSubmissions} (${codingSuccessRate}% success rate)
- Weak Topics: ${weakTopics || 'None identified yet'}
- Mock Tests Taken: ${mockTestsTaken}
- Average Mock Test Score: ${avgMockScore}
- Recent Activity: Analyzed ${totalSubmissions} coding submissions and ${mockTestsTaken} tests.
Use this data to provide personalized advice, identify weaknesses, and encourage improvement.
`;
      } catch (error) {
          console.error("Error fetching user stats for AI:", error);
      }
  }
  
  switch (mode) {
    case 'coding':
      prompt = `Generate a coding problem on ${userPrompt || 'General'}. Return STRICT JSON with keys: title, description, inputFormat, outputFormat, constraints, sampleInput, sampleOutput, topics (array of strings), acceptance (string like '45%'). Do not use Markdown codes.`;
      break;
    case 'aptitude':
      prompt = `Generate 1 aptitude MCQ on ${userPrompt || 'General'}. Return STRICT JSON with keys: question, options (array of strings), correctAnswer (index number 0-3), explanation.`;
      break;
    case 'mocktest':
      prompt = `Create a structure for a mock test for a placement exam focusing on ${userPrompt}. Suggest sections and difficulty distribution.`;
      break;
    case 'interview':
      prompt = `Act as an interviewer. Ask a technical question about ${userPrompt} for a fresh graduate.`;
      break;
    case 'resume':
      prompt = `Analyze this resume content and provide ATS score (0-100), missing keywords, and specific improvement suggestions. Resume content: ${context}`;
      break;
    case 'job':
      prompt = `Generate a job description for ${userPrompt}. Return STRICT JSON with keys: role, company, location, type (Internship/Full Time), description, skills (array of strings), salary.`;
      break;
    case 'summary':
      prompt = `Summarize the following study material or topic: ${userPrompt}.`;
      break;
    case 'chat':
    case 'mentorship':
      prompt = `${statsContext}\n\nYou are an AI Placement Mentor. Respond to the student's question: "${userPrompt}". be encouraging, concise, and helpful. If they ask about their performance, use the provided stats.`;
      break;
    case 'performance_analysis':
      prompt = `${statsContext}\n\nAnalyze the student's performance based on the provided stats. Identify areas of weakness/strength and provide 3 specific actionable suggestions for improvement.`;
      break;
    default:
      prompt = userPrompt;
  }

  const aiResponse = await generateContent(prompt, ['coding', 'aptitude', 'job'].includes(mode) ? 'json' : 'text');
  
  try {
      fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] Raw AI Response: ${aiResponse.substring(0, 100)}...\n`);
  } catch(e) {}

  // Try parsing JSON if mode expects it
  let parsedResponse = aiResponse;
  if (['coding', 'aptitude', 'job'].includes(mode)) {
      try {
          // Remove potential markdown code blocks ```json ... ```
          const cleanJson = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanJson);
          
          // Normalize keys to lowercase camelCase
          parsedResponse = {};
          for (const key in parsed) {
              const lowerKey = key.charAt(0).toLowerCase() + key.slice(1);
              // Handle specific mappings if needed (e.g. 'Input Format' -> 'inputFormat')
              const finalKey = lowerKey.replace(/\s+(.)/g, (match, group1) => group1.toUpperCase());
              parsedResponse[finalKey] = parsed[key];
          }
      } catch (e) {
          try {
              fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] JSON Parse Error: ${e.message}\n`);
          } catch(err) {}
          console.error("Failed to parse AI JSON response", e);
          // Return raw text if parse fails, or handle graceful error
      }
  }

  res.status(200).json({
    mode,
    result: parsedResponse
  });
});

export { generateAIContent };
