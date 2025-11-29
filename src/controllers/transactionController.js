import Transaction from '../models/Transaction.js';
import Book from '../models/Book.js';
import User from '../models/User.js';

/**
 * @desc    Borrow a book
 * @route   POST /api/transactions/borrow/:bookId
 * @access  Private
 */
export const borrowBook = async (req, res) => {
    try {
        const { bookId } = req.params;
        const userId = req.user._id;

        // Check if book exists
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        // Check if book is available
        if (book.availableCopies <= 0) {
            return res.status(400).json({
                success: false,
                message: 'No copies available for this book',
            });
        }

        // Check if user already has an active transaction for this book
        const existingTransaction = await Transaction.findOne({
            user: userId,
            book: bookId,
            status: { $in: ['Active', 'Overdue'] },
        });

        if (existingTransaction) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active loan for this book',
            });
        }

        // Create transaction
        const transaction = await Transaction.create({
            user: userId,
            book: bookId,
        });

        // Decrement available copies
        book.availableCopies -= 1;
        await book.save();

        // Add book to user's borrow history if not already there
        const user = await User.findById(userId);
        if (!user.borrowHistory.includes(bookId)) {
            user.borrowHistory.push(bookId);
            await user.save();
        }

        // Populate transaction details
        await transaction.populate(['book', 'user']);

        res.status(201).json({
            success: true,
            message: 'Book borrowed successfully',
            transaction,
        });
    } catch (error) {
        console.error('Borrow book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to borrow book',
            error: error.message,
        });
    }
};

/**
 * @desc    Return a book
 * @route   POST /api/transactions/return/:bookId
 * @access  Private
 */
export const returnBook = async (req, res) => {
    try {
        const { bookId } = req.params;
        const userId = req.user._id;

        // Find active transaction
        const transaction = await Transaction.findOne({
            user: userId,
            book: bookId,
            status: { $in: ['Active', 'Overdue'] },
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'No active loan found for this book',
            });
        }

        // Check if overdue and calculate fine
        transaction.checkOverdue();

        // Update transaction
        transaction.returnDate = new Date();
        transaction.status = 'Returned';
        await transaction.save();

        // Increment available copies
        const book = await Book.findById(bookId);
        if (book) {
            book.availableCopies += 1;
            await book.save();
        }

        // Populate transaction details
        await transaction.populate(['book', 'user']);

        res.status(200).json({
            success: true,
            message: transaction.fine > 0
                ? `Book returned successfully. Fine: $${transaction.fine}`
                : 'Book returned successfully',
            transaction,
            fine: transaction.fine,
        });
    } catch (error) {
        console.error('Return book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to return book',
            error: error.message,
        });
    }
};

/**
 * @desc    Get all transactions for current user
 * @route   GET /api/transactions/my
 * @access  Private
 */
export const getMyTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id })
            .populate('book')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            transactions,
        });
    } catch (error) {
        console.error('Get my transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch transactions',
            error: error.message,
        });
    }
};

/**
 * @desc    Get all transactions (Admin only)
 * @route   GET /api/transactions
 * @access  Private/Admin
 */
export const getAllTransactions = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        // Build filter
        const filter = {};
        if (status) {
            filter.status = status;
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const transactions = await Transaction.find(filter)
            .populate('user', 'name email')
            .populate('book', 'title author isbn')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Transaction.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: transactions.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            transactions,
        });
    } catch (error) {
        console.error('Get all transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch transactions',
            error: error.message,
        });
    }
};
