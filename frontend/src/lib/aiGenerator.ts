// This service simulates AI content generation based on the user's prompt structure.
// In a real application, this would call a backend API (OpenAI/Gemini).

import api from './api';

export const aiGenerator = {
  // 1. AI-Generated Coding Questions
  generateCodingQuestion: async (topic: string, difficulty: string) => {
    try {
      const response = await api.post('/ai/generate', {
        mode: 'coding',
        userPrompt: `${topic} ${difficulty}`
      });
      return response.data.result;
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      throw new Error(error.response?.data?.message || error.message || "AI Generation Failed");
    }
  },

  // 2. AI-Generated Aptitude Questions
  generateAptitudeQuestion: async (topic: string, difficulty: string) => {
    try {
      const response = await api.post('/ai/generate', {
        mode: 'aptitude',
        userPrompt: `${topic} ${difficulty}`
      });
      return response.data.result;
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      throw new Error(error.response?.data?.message || error.message || "AI Generation Failed");
    }
  },

  // 3. AI-Generated Job Description
  generateJobDescription: async (role: string, company: string) => {
    try {
    const response = await api.post('/ai/generate', {
            mode: 'job',
            userPrompt: `Generate a job description for ${role} at ${company} with salary, skills, match score.`
        });
        return response.data.result;
    } catch (error: any) {
        console.error("AI Gen Error:", error);
        throw new Error(error.response?.data?.message || error.message || "AI Generation Failed");
    }
  },
  
  // 4. AI-Generated Daily Quiz Question
  generateDailyQuizQuestion: async (topic: string, difficulty: string) => {
      try {
          const response = await api.post('/ai/generate', {
              mode: 'aptitude', // Re-using aptitude mode as quiz questions are similar
              userPrompt: `Generate a multiple choice question about ${topic} with difficulty ${difficulty}. Include options, correct answer index, and explanation.`
          });
          return response.data.result;
      } catch (error: any) {
          console.error("AI Gen Error:", error);
          throw new Error(error.response?.data?.message || error.message || "AI Generation Failed");
      }
  }
};
