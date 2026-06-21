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

  // ... (stats fetching logic maintained) ...
  // Re-implement the stats context logic because I am replacing the whole function wrapper to catch the outer errors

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
      prompt = `Generate a coding problem on ${userPrompt || 'General'}. Return STRICT JSON with keys: title, description, inputFormat, outputFormat, constraints, sampleInput, sampleOutput, testCases (array of objects with input and output keys, provide at least 3 distinct cases), topics (array of strings), acceptance (string like '45%'). Do not use Markdown codes.`;
      break;
    case 'aptitude':
      prompt = `Generate 1 aptitude MCQ on ${userPrompt || 'General'}. Return STRICT JSON with keys: question, options (array of strings), correctAnswer (index number 0-3), explanation.`;
      break;
    case 'mocktest':
    case 'mocktest_init':
      prompt = `Create a structure for a mock test for a placement exam focusing on ${userPrompt}. Suggest sections and difficulty distribution.`;
      break;
    case 'mocktest_questions':
      prompt = `Generate a full placement mock test with 3 sections: Aptitude (5 questions), Technical (5 questions), and Verbal (5 questions). Return STRICT JSON with two keys: 
      1. 'sections': array of objects { title, questions (count), duration (in minutes) }.
      2. 'questions': flat array of 15 objects { id, question, options (array of 4 strings), correctAnswer (index 0-3), sectionId (0, 1, or 2 matching the section index) }.`;
      break;
    case 'interview':
    case 'interview_questions':
      prompt = `Generate 5 mock interview questions for a ${userPrompt || 'Software Engineer'} role. Include a mix of behavioral, technical, and situational questions. Return STRICT JSON as an array of strings. Example: ["Tell me about yourself.", "Explain a complex project..."]`;
      break;
    case 'interview_feedback':
        prompt = `Analyze this interview transcript and provide feedback. Transcript: ${JSON.stringify(context)}. Return STRICT JSON with keys: score (0-100), strengths (array of strings), weaknesses (array of strings), suggestions (array of strings).`;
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
    case 'study_plan':
      prompt = `${statsContext}\n\nGenerate a 4-week personalized study plan. Return STRICT JSON with a 'plan' key containing 4 objects, each with: week (string 'Week 1'), topic (string), progress (number 0), status (string 'upcoming'). Focus on weak areas.`;
      break;
    case 'study_resources':
      prompt = `${statsContext}\n\nSuggest 3 learning resources based on weak topics. Return STRICT JSON with a 'resources' key containing 3 objects: title, type (Video/Article/Practice), duration, difficulty.`;
      break;
    case 'daily_tasks':
      prompt = `${statsContext}\n\nGenerate 4 specific daily tasks for today. Return STRICT JSON with a 'tasks' key containing 4 objects: id (number), task (string), time (string e.g. '30 min'), completed (boolean false).`;
      break;
    default:
      prompt = userPrompt;
  }

  try {
      const aiResponse = await generateContent(prompt, ['coding', 'aptitude', 'job'].includes(mode) ? 'json' : 'text');
      
      try {
          fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] Raw AI Response: ${aiResponse.substring(0, 100)}...\n`);
      } catch(e) {}

      // Try parsing JSON if mode expects it
      let parsedResponse = aiResponse;
      if (['coding', 'aptitude', 'job', 'interview_questions', 'interview_feedback', 'interview', 'mocktest_questions', 'study_plan', 'study_resources', 'daily_tasks'].includes(mode)) {
          try {
              // Remove potential markdown code blocks ```json ... ```
              let cleanJson = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
              
              // sometimes AI returns text before/after JSON, try to find the first { and last }
              const firstOpen = cleanJson.indexOf('{');
              const lastClose = cleanJson.lastIndexOf('}');
              if (firstOpen !== -1 && lastClose !== -1) {
                  cleanJson = cleanJson.substring(firstOpen, lastClose + 1);
              } else {
                  // Try finding array [ ]
                  const firstBracket = cleanJson.indexOf('[');
                  const lastBracket = cleanJson.lastIndexOf(']');
                  if (firstBracket !== -1 && lastBracket !== -1) {
                      cleanJson = cleanJson.substring(firstBracket, lastBracket + 1);
                  }
              }

              const parsed = JSON.parse(cleanJson);
              
              // Normalize keys to lowercase camelCase
              parsedResponse = {};
              if (Array.isArray(parsed)) {
                  parsedResponse = parsed; // Keep arrays as is (e.g. interview questions)
              } else {
                  for (const key in parsed) {
                      const lowerKey = key.charAt(0).toLowerCase() + key.slice(1);
                      // Handle specific mappings if needed (e.g. 'Input Format' -> 'inputFormat')
                      const finalKey = lowerKey.replace(/\s+(.)/g, (match, group1) => group1.toUpperCase());
                      parsedResponse[finalKey] = parsed[key];
                  }
              }
          } catch (e) {
              try {
                  fs.appendFileSync('backend_debug.log', `[${new Date().toISOString()}] JSON Parse Error: ${e.message} | Input: ${aiResponse.substring(0, 200)}...\n`);
              } catch(err) {}
              console.error("Failed to parse AI JSON response", e);
              console.error("Raw AI Response:", aiResponse); 
              // Return raw text if parse fails, or handle graceful error
          }
      }

      res.status(200).json({
        mode,
        result: parsedResponse
      });

  } catch (error) {
      // Catch AI generation errors (Rate Limit, Auth, etc)
      console.error("AI Generation Error:", error.message);
      
      let userMessage = "AI service is currently unavailable. Please try again later.";
      if (error.message.includes("Rate Limit")) {
          userMessage = "AI service is currently unavailable. Please try again later.";
      }

      // Return 200 with error flag so frontend handles it gracefully without throwing
      res.status(200).json({
          mode,
          error: true,
          message: userMessage
      });
  }
});

export { generateAIContent };
