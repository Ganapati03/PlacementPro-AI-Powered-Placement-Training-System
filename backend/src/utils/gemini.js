import axios from 'axios';
import fs from 'fs';

const generateContent = async (prompt, type = 'text') => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("GEMINI_API_KEY is missing in environment variables");
        throw new Error("GEMINI_API_KEY is missing");
    }
    console.log(`Using Gemini Model: gemini-2.5-flash-lite`);
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{
        parts: [{ text: prompt }]
      }]
    };
    
    // Add specific settings based on type if needed (e.g. JSON mode)
    if (type === 'json') {
       payload.generationConfig = {
            responseMimeType: "application/json"
       }
    }

    const response = await axios.post(url, payload);
    
    if (response.data && response.data.candidates && response.data.candidates.length > 0) {
      return response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error('No candidates returned from Gemini API');
    }
  } catch (error) {
    try {
        const errorMsg = `[${new Date().toISOString()}] Gemini API Error: ${error.response?.status} - ${JSON.stringify(error.response?.data || error.message)}\n`;
        fs.appendFileSync('backend_debug.log', errorMsg);
    } catch(e) {}
    
    console.error('Gemini API Error Status:', error.response?.status);
    console.error('Gemini API Error Data:', JSON.stringify(error.response?.data, null, 2));
    console.error('Gemini API Error Message:', error.message);
    throw new Error('Failed to generate content from AI');
  }
};

export { generateContent };
