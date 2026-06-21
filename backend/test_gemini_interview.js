
import { generateContent } from './src/utils/gemini.js';
import dotenv from 'dotenv';

dotenv.config();

async function testGeminiUtility() {
    console.log("Testing Gemini 2.5-flash and 2.5-flash-lite...");
    
    if (!process.env.GEMINI_API_KEY) {
        console.error("❌ GEMINI_API_KEY is missing in .env");
        process.exit(1);
    }

    try {
        const prompt = `
            You are an expert interviewer.
            Ask a simple introductory question for a React Developer role.
            Output ONLY the question text.
        `;
        
        console.log("Sending prompt via generateContent...");
        const text = await generateContent(prompt, 'text');
        
        console.log("\n✅ Response Received:");
        console.log("---------------------------------------------------");
        console.log(text);
        console.log("---------------------------------------------------");
        
    } catch (error) {
        console.error("\n❌ Verification Failed:", error.message);
    }
}

testGeminiUtility();
