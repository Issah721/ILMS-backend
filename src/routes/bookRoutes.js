import express from 'express';
import {
    getAllBooks,
    getBookById,
    searchBooks,
    createBook,
    updateBook,
    deleteBook,
} from '../controllers/bookController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import adminMiddleware from '../middleware/adminMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/books/search
 * @desc    Search books by title or author
 * @access  Public
 * NOTE: This must come BEFORE /:id route
 */
router.get('/search', searchBooks);

/**
 * @route   GET /api/books
 * @desc    Get all books with pagination
 * @access  Public
 */
router.get('/', getAllBooks);

/**
 * @route   GET /api/books/:id
 * @desc    Get single book by ID
 * @access  Public
 */
router.get('/:id', getBookById);

/**
 * @route   POST /api/books
 * @desc    Create a new book
 * @access  Private/Admin
 */
router.post('/', adminMiddleware, createBook);

/**
 * @route   PUT /api/books/:id
 * @desc    Update a book
 * @access  Private/Admin
 */
router.put('/:id', adminMiddleware, updateBook);

/**
 * @route   DELETE /api/books/:id
 * @desc    Delete a book
 * @access  Private/Admin
 */
router.delete('/:id', adminMiddleware, deleteBook);

export default router;
