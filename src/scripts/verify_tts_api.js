
import fs from 'fs';

async function testTTS() {
    try {
        console.log("Testing TTS API...");

        const response = await fetch('http://localhost:3000/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: "Hello, this is a test of the Qwen TTS system.",
                style: "Speak like a professional news presenter"
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        console.log(`Received audio buffer of size: ${buffer.length} bytes`);

        if (buffer.length < 1000) {
            console.warn("Warning: Audio buffer seems too small.");
        } else {
            console.log("Audio size looks reasonable.");
        }

        fs.writeFileSync('test_output.wav', buffer);
        console.log("Saved test_output.wav");

    } catch (error) {
        console.error("Test failed:", error);
        process.exit(1);
    }
}

setTimeout(testTTS, 2000);
