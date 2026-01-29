
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.error("Please provide GEMINI_API_KEY in .env file");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
    console.log("Fetching available models...");
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        if (data.models) {
            const ttsModels = data.models.filter(m => m.name.includes("tts") || m.name.includes("speech"));
            console.log("Found likely TTS models:", ttsModels.map(m => m.name));
            return ttsModels;
        } else {
            console.log("No models found or error listing:", data);
        }
    } catch (error) {
        console.error("Error listing models:", error);
    }
}

async function tryGenerateSpeechRest(text, modelName = "gemini-2.5-flash-tts") {
    console.log(`Attempting to generate speech with model ${modelName}...`);

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;
        const payload = {
            contents: [{ parts: [{ text: text }] }]
        };

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("REST Request failed:", response.status, errText);
            return;
        }

        const data = await response.json();
        console.log("Response structure:", JSON.stringify(data, null, 2).substring(0, 500));
    } catch (e) {
        console.error("Validation failed:", e);
    }
}

async function quickVerify() {
    const modelName = "gemini-2.5-flash-preview-tts";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;

    const payload = {
        contents: [{ parts: [{ text: "Hello, this is a test of Gemini 2.5 Flash TTS." }] }],
        generationConfig: {
            responseModalities: ["AUDIO"],
            responseMimeType: "audio/wav",
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: {
                        voiceName: "Puck"
                    }
                }
            }
        }
    };

    console.log(`Sending request to ${modelName}...`);
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error("Error:", response.status, await response.text());
            return;
        }

        const data = await response.json();
        console.log("Response received.");

        if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {
            const parts = data.candidates[0].content.parts;
            const audioPart = parts.find(p => p.inlineData || p.binaryData);

            if (audioPart) {
                console.log("Audio part found!");
                console.log("MimeType:", audioPart.inlineData?.mimeType);
                const base64Data = audioPart.inlineData?.data;
                if (base64Data) {
                    const buffer = Buffer.from(base64Data, 'base64');
                    fs.writeFileSync("test_gemini.wav", buffer);
                    console.log("Saved test_gemini.wav");
                }
            } else {
                console.log("No audio part found. Parts:", parts);
            }
        } else {
            console.log("Unexpected response structure:", JSON.stringify(data, null, 2));
        }

    } catch (e) {
        console.error("Exception:", e);
    }
}

quickVerify();

