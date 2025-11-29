import express from 'express';

const router = express.Router();

/**
 * Root API endpoint
 * Returns basic API information
 */
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'ILMS API Server is running',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            books: '/api/books',
            stats: '/api/stats',
            recommendations: '/api/recommendations',
            transactions: '/api/transactions',
        },
    });
});

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
    });
});

export default router;
