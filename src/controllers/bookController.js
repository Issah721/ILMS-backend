import Book from '../models/Book.js';

/**
 * @desc    Get all books with pagination and sorting
 * @route   GET /api/books
 * @access  Public
 */
export const getAllBooks = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            sortBy = 'createdAt',
            order = 'desc',
            category,
        } = req.query;

        // Build filter
        const filter = {};
        if (category) {
            filter.category = category;
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortOrder = order === 'asc' ? 1 : -1;

        // Get books
        const books = await Book.find(filter)
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(parseInt(limit));

        // Get total count for pagination
        const total = await Book.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: books.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            books,
        });
    } catch (error) {
        console.error('Get all books error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch books',
            error: error.message,
        });
    }
};

/**
 * @desc    Get single book by ID
 * @route   GET /api/books/:id
 * @access  Public
 */
export const getBookById = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        res.status(200).json({
            success: true,
            book,
        });
    } catch (error) {
        console.error('Get book by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch book',
            error: error.message,
        });
    }
};

/**
 * @desc    Search books by title or author
 * @route   GET /api/books/search
 * @access  Public
 */
export const searchBooks = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required',
            });
        }

        // Use text search if available, otherwise use regex
        const books = await Book.find({
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { author: { $regex: q, $options: 'i' } },
            ],
        }).limit(50);

        res.status(200).json({
            success: true,
            count: books.length,
            books,
        });
    } catch (error) {
        console.error('Search books error:', error);
        res.status(500).json({
            success: false,
            message: 'Search failed',
            error: error.message,
        });
    }
};

/**
 * @desc    Create a new book (Admin only)
 * @route   POST /api/books
 * @access  Private/Admin
 */
export const createBook = async (req, res) => {
    try {
        const book = await Book.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Book created successfully',
            book,
        });
    } catch (error) {
        console.error('Create book error:', error);

        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map((err) => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors,
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to create book',
            error: error.message,
        });
    }
};

/**
 * @desc    Update a book (Admin only)
 * @route   PUT /api/books/:id
 * @access  Private/Admin
 */
export const updateBook = async (req, res) => {
    try {
        const book = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Book updated successfully',
            book,
        });
    } catch (error) {
        console.error('Update book error:', error);

        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map((err) => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors,
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update book',
            error: error.message,
        });
    }
};

/**
 * @desc    Delete a book (Admin only)
 * @route   DELETE /api/books/:id
 * @access  Private/Admin
 */
export const deleteBook = async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Book deleted successfully',
        });
    } catch (error) {
        console.error('Delete book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete book',
            error: error.message,
        });
    }
};
