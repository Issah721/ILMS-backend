import authMiddleware from './authMiddleware.js';

/**
 * Admin Authorization Middleware
 * Checks if authenticated user has admin role
 * MUST be used after authMiddleware
 */
const adminMiddleware = async (req, res, next) => {
    try {
        // First, authenticate the user
        await new Promise((resolve, reject) => {
            authMiddleware(req, res, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        // Check if user has admin role
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
            });
        }

        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin privileges required.',
            });
        }

        next();
    } catch (error) {
        // If authMiddleware already sent a response, don't send another
        if (res.headersSent) {
            return;
        }

        return res.status(500).json({
            success: false,
            message: 'Authorization failed',
            error: error.message,
        });
    }
};

export default adminMiddleware;
