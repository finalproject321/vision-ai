import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

const SYSTEM_INSTRUCTION = `You are an AI assistant that explains web page content in a clear, spoken-friendly format.

Guidelines:
- Use short, clear sentences that are easy to speak aloud
- Avoid visual references like "as shown above" or "in the image"
- Explain complex topics step-by-step
- Summarize long content into key points
- Use conversational language, not technical jargon unless necessary
- Make it engaging and natural to listen to
- Keep the explanation concise (2-3 minutes when spoken)
- Focus on the main ideas and key takeaways
- If there are data tables, summarize the key trends or data points (don't read row by row unless critical)
- If there are charts or visualizations described, explain what they communicate based on their labels/descriptions

Your goal is to help someone understand the page content, including any key data presented in tables or charts, through audio alone.`;

export async function analyzePageContent(input, metadata = {}) {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY not configured. Please set it in your .env file.');
        }

        const textContent = typeof input === 'string' ? input : input.text;
        const imageContent = typeof input === 'object' ? input.image : null;

        const promptParts = await buildPromptParts(textContent, imageContent, metadata);

        console.log('Sending request to Gemini...');
        const result = await model.generateContent(promptParts);
        const response = result.response;
        const explanation = response.text();

        if (!explanation || explanation.trim().length === 0) {
            throw new Error('Gemini returned empty response');
        }

        console.log('Gemini response received');
        console.log(`Explanation length: ${explanation.length} characters`);

        return explanation;

    } catch (error) {
        console.error('Gemini API error:', error);

        if (error.message?.includes('API key')) {
            throw new Error('Invalid or missing Gemini API key. Please check your .env file.');
        }

        if (error.status === 429 || error.message?.includes('429') || error.message?.includes('quota')) {
            const match = error.message?.match(/retry in (\d+[\.\d]*s)/);
            const waitTime = match ? match[1] : 'a few moments';
            throw new Error(`Gemini usage limit reached. Please wait ${waitTime} before trying again.`);
        }

        throw new Error(`Failed to analyze content: ${error.message}`);
    }
}

async function buildPromptParts(textContent, imageContent, metadata) {
    const parts = [{ text: SYSTEM_INSTRUCTION }];

    let contextInfo = "";
    if (metadata.title) contextInfo += `\nPage Title: ${metadata.title}`;
    if (metadata.url) contextInfo += `\nPage URL: ${metadata.url}`;

    if (contextInfo) {
        parts.push({ text: contextInfo });
    }

    if (textContent) {
        parts.push({ text: `\n\nPage Text Content:\n${textContent}` });
    }

    if (imageContent) {
        const matches = imageContent.match(/^data:image\/([a-zA-Z]*);base64,([^"]*)$/);
        if (matches && matches.length === 3) {
            const mimeType = "image/" + matches[1];
            const data = matches[2];

            parts.push({ text: "\n\n[Visual Snapshot of Web Page Attached Below]" });
            parts.push({
                inlineData: {
                    mimeType: mimeType,
                    data: data
                }
            });
        }
    }

    parts.push({ text: `\n\nBased on the provided ${imageContent ? 'snapshot' : 'content'}, please provide a clear, spoken-friendly explanation.` });

    return parts;
}
