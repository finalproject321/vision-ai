
import express from 'express';
import { generateSpeech } from '../services/ttsService.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { text, style } = req.body;

        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        const audioBuffer = await generateSpeech(text, style);

        res.set({
            'Content-Type': 'audio/wav',
            'Content-Length': audioBuffer.length
        });

        res.send(audioBuffer);

    } catch (error) {
        console.error('TTS Route Error:', error);
        res.status(500).json({ error: 'Failed to generate speech' });
    }
});

export default router;
