import express from 'express';
import {
    borrowBook,
    returnBook,
    getMyTransactions,
    getAllTransactions,
} from '../controllers/transactionController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import adminMiddleware from '../middleware/adminMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/transactions/borrow/:bookId
 * @desc    Borrow a book
 * @access  Private
 */
router.post('/borrow/:bookId', authMiddleware, borrowBook);

/**
 * @route   POST /api/transactions/return/:bookId
 * @desc    Return a book
 * @access  Private
 */
router.post('/return/:bookId', authMiddleware, returnBook);

/**
 * @route   GET /api/transactions/my
 * @desc    Get all transactions for current user
 * @access  Private
 */
router.get('/my', authMiddleware, getMyTransactions);

/**
 * @route   GET /api/transactions
 * @desc    Get all transactions (Admin only)
 * @access  Private/Admin
 */
router.get('/', adminMiddleware, getAllTransactions);

export default router;
