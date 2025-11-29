import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import rootRouter from './routes/index.js';
import authRoutes from './routes/authRoutes.js';
import bookRoutes from './routes/bookRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';

/**
 * Initialize Express Application
 */
const app = express();

// ============================================
// Security Middleware
// ============================================

// Helmet - Set various HTTP headers for security
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS - Enable Cross-Origin Resource Sharing
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// ============================================
// General Middleware
// ============================================

// Body Parser - Parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Morgan - HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// ============================================
// Routes
// ============================================

// Root routes
app.use('/api', rootRouter);

// Authentication routes (Phase 2)
app.use('/api/auth', authRoutes);

// Book routes (Phase 3)
app.use('/api/books', bookRoutes);

// Stats routes (Phase 3)
app.use('/api/stats', statsRoutes);

// Recommendation routes (Phase 3)
app.use('/api/recommendations', recommendationRoutes);

// Transaction routes (Phase 3)
app.use('/api/transactions', transactionRoutes);

// ============================================
// Error Handling
// ============================================

// 404 Handler - Must be after all other routes
app.use(notFound);

// Global Error Handler - Must be last
app.use(errorHandler);

export default app;
