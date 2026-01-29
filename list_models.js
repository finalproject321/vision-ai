
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

async function listModels() {
    console.log("Fetching available models...");
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        if (data.models) {
            console.log("--- Available Models ---");
            data.models.forEach(m => {
                console.log(`Name: ${m.name}`);
                console.log(`Display: ${m.displayName}`);
                console.log(`Methods: ${m.supportedGenerationMethods.join(', ')}`);
                console.log('---');
            });
        } else {
            console.log("No models found or error listing:", data);
        }
    } catch (error) {
        console.error("Error listing models:", error);
    }
}

listModels();
