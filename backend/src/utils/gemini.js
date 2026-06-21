import axios from 'axios';
import fs from 'fs';

const generateContent = async (prompt, type = 'text') => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("GEMINI_API_KEY is missing in environment variables");
        throw new Error("GEMINI_API_KEY is missing");
    }
    const models = [
        'gemini-2.5-flash', 
        'gemini-2.5-flash-lite', 
        'gemini-1.5-flash', 
        'gemini-1.5-pro', 
        'gemini-pro'
    ];
    
    const payload = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
          maxOutputTokens: 2048,
          temperature: 0.7
      }
    };
    
    // Add specific settings based on type if needed (e.g. JSON mode)
    if (type === 'json') {
       payload.generationConfig = {
            responseMimeType: "application/json"
       }
    }
    
    let lastError = null;

    for (const model of models) {
        try {
            console.log(`Trying Gemini Model: ${model}...`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            
            const response = await axios.post(url, payload);
            
            if (response.data && response.data.candidates && response.data.candidates.length > 0) {
                console.log(`✅ Success with ${model}`);
                return response.data.candidates[0].content.parts[0].text;
            }
        } catch (error) {
            console.warn(`❌ Failed with ${model}: ${error.response?.status || error.message}`);
            lastError = error;
            
            // If it's a 403 (Invalid Key), no point trying other models
            if (error.response?.status === 403) {
                 throw new Error("API Key Invalid. Please check your Google Gemini API Key.");
            }
            // Continue to next model for 404, 429, 503, etc.
        }
    }

    // If we're here, all models failed
    if (lastError) {
        throw lastError;
    } else {
        throw new Error("All AI models failed to respond.");
    }
  } catch (error) {
    let errorMessage = 'Failed to generate content from AI';
    
    if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        // Check for specific error conditions
        if (status === 403) {
            errorMessage = "API Key Invalid or Leaked. Please check your Google Gemini API Key.";
        } else if (status === 429) {
            errorMessage = "AI Rate Limit Exceeded on ALL available models.";
        } else if (status === 503) {
            errorMessage = "AI Models Overloaded. Please try again in a few moments.";
        } else if (data && data.error && data.error.message) {
            errorMessage = `AI Error: ${data.error.message}`;
        }
    } else if (error.message) {
         errorMessage = error.message;
    }

    try {
        const logMsg = `[${new Date().toISOString()}] Gemini API Error: ${errorMessage}\n`;
        fs.appendFileSync('backend_debug.log', logMsg);
    } catch(e) {}
    
    console.error('Gemini API Error:', errorMessage);
    throw new Error(errorMessage);
  }
};

export { generateContent };
