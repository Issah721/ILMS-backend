import express from 'express';
import { getRecommendations } from '../controllers/recommendationController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/recommendations/me
 * @desc    Get AI-powered book recommendations for current user
 * @access  Private (requires authentication)
 */
router.get('/me', authMiddleware, getRecommendations);

export default router;
