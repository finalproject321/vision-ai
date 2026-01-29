import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import analyzeRouter from './routes/analyze.js';
import ttsRoutes from './routes/ttsRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors({
    origin: [
        'chrome-extension://*',
        /^chrome-extension:\/\//,
        'http://localhost:*',
        'http://127.0.0.1:*'
    ],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});
app.use('/analyze', analyzeRouter);
app.use('/tts', ttsRoutes);

app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'Nova AI Backend'
    });
});

app.get('/', (req, res) => {
    res.json({
        name: 'Nova AI Backend API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            analyze: '/analyze (POST)'
        }
    });
});

app.use((err, req, res, next) => {
    console.error('Error:', err);

    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
        timestamp: new Date().toISOString()
    });
});

// 404 
app.use((req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.path
    });
});

app.listen(PORT, () => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Nova AI Backend Server`);
    console.log(`Running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    if (!process.env.GEMINI_API_KEY) {
        console.warn('WARNING: GEMINI_API_KEY not provided');
    }
});
