
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function listModels() {
    console.log("Checking available Gemini models...");
    
    if (!process.env.GEMINI_API_KEY) {
        console.error("❌ GEMINI_API_KEY is missing");
        process.exit(1);
    }

    try {
        // We can't list models directly with the high-level SDK easily in some versions,
        // but we can try a fetch call or just test a few known ones.
        // Or we can try the simple fetch method if the SDK doesn't expose list_models easily
        
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        
        const modelsToTest = ["gemini-1.5-flash", "gemini-pro", "gemini-1.0-pro", "gemini-1.5-pro"];
        
        for (const modelName of modelsToTest) {
            console.log(`\nTesting model: ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello, are you there?");
                const response = await result.response;
                console.log(`✅ ${modelName} is WORKING! Response: ${response.text().substring(0, 50)}...`);
            } catch (e) {
                console.log(`❌ ${modelName} FAILED: ${e.message.split('[')[0].trim()}`);
            }
        }
        
    } catch (error) {
        console.error("Critical Error:", error);
    }
}

listModels();
