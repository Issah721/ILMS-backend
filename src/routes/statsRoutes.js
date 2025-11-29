import express from 'express';
import { getStats, getAnalytics } from '../controllers/statsController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import adminMiddleware from '../middleware/adminMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/stats
 * @desc    Get dashboard statistics
 * @access  Private (requires authentication)
 */
router.get('/', authMiddleware, getStats);

/**
 * @route   GET /api/stats/analytics
 * @desc    Get detailed analytics
 * @access  Private/Admin
 */
router.get('/analytics', adminMiddleware, getAnalytics);

export default router;
