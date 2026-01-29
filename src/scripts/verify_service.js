
import { generateSpeech } from "../services/ttsService.js";
import fs from "fs";

async function verify() {
    try {
        console.log("Testing generateSpeech through service...");
        const buf = await generateSpeech("This is a final verification of the Gemini TTS service.");
        fs.writeFileSync("test_service_output.wav", buf);
        console.log("Success! Saved test_service_output.wav");
    } catch (e) {
        console.error("Service verification failed:", e);
    }
}

verify();
