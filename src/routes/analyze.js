import express from 'express';
import { analyzePageContent } from '../services/geminiService.js';
import { cleanText } from '../utils/textCleaner.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
    try {
        const { mode, content, image, url, title } = req.body;

        if (!mode) {
            return res.status(400).json({
                error: 'Missing required field: mode'
            });
        }

        if (mode !== 'text' && mode !== 'image') {
            return res.status(400).json({
                error: 'Invalid mode. Must be "text" or "image"'
            });
        }

        let cleanedContent = '';

        if (mode === 'text') {
            if (!content) {
                return res.status(400).json({ error: 'Missing content for text mode' });
            }
            cleanedContent = cleanText(content);
            if (!cleanedContent || cleanedContent.length < 10) {
                return res.status(400).json({ error: 'Content too short or empty after cleaning' });
            }
        } else if (mode === 'image') {
            if (!image) {
                return res.status(400).json({ error: 'Missing image data for image mode' });
            }
            if (!image.startsWith('data:image/')) {
                return res.status(400).json({ error: 'Invalid image format. Must be base64 data URI.' });
            }
        }

        console.log(`Analyzing page: ${title || url || 'Unknown'} [Mode: ${mode}]`);
        if (mode === 'text') {
            console.log(`Content length: ${cleanedContent.length} characters`);
        } else {
            console.log(`Image received.`);
        }

        const explanation = await analyzePageContent({
            text: mode === 'text' ? cleanedContent : null,
            image: mode === 'image' ? image : null
        }, {
            url,
            title,
            mode
        });

        res.json({
            success: true,
            explanationText: explanation,
            metadata: {
                mode,
                url,
                title,
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('❌ Analysis error:', error);
        next(error);
    }
});

export default router;
