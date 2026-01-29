
import dotenv from "dotenv";
import { pcmToWav } from "../utils/wavUtils.js";

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.5-flash-preview-tts";

export async function generateSpeech(text) {
    if (!API_KEY) {
        throw new Error("GEMINI_API_KEY not found in environment variables");
    }

    try {
        console.log(`Generating speech with ${MODEL_NAME}...`);

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;
        const payload = {
            contents: [{ parts: [{ text: text }] }],
            generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: {
                            voiceName: "Puck"
                        }
                    }
                }
            }
        };

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Gemini API Error: ${response.status} ${errorText}`);
        }

        const data = await response.json();

        if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {
            const parts = data.candidates[0].content.parts;
            const audioPart = parts.find(p => p.inlineData || p.binaryData);

            if (audioPart && audioPart.inlineData && audioPart.inlineData.data) {
                const pcmBuffer = Buffer.from(audioPart.inlineData.data, 'base64');
                return pcmToWav(pcmBuffer, 24000);
            }
        }

        throw new Error("No audio data found in Gemini response");

    } catch (error) {
        console.error("Error generating speech:", error);
        throw error;
    }
}
