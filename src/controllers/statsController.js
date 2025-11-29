import Book from '../models/Book.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/stats
 * @access  Private (requires authentication)
 */
export const getStats = async (req, res) => {
    try {
        // Get total books
        const total_books = await Book.countDocuments();

        // Get total users
        const total_users = await User.countDocuments();

        // Calculate books available (sum of all availableCopies)
        const booksAggregate = await Book.aggregate([
            {
                $group: {
                    _id: null,
                    totalAvailable: { $sum: '$availableCopies' },
                    totalCopies: { $sum: '$totalCopies' },
                },
            },
        ]);

        const books_available = booksAggregate.length > 0 ? booksAggregate[0].totalAvailable : 0;
        const totalAllCopies = booksAggregate.length > 0 ? booksAggregate[0].totalCopies : 0;

        // Calculate books borrowed (totalCopies - availableCopies)
        const books_borrowed = totalAllCopies - books_available;

        // CRITICAL: Return exact format frontend expects
        res.status(200).json({
            total_books,
            total_users,
            books_available,
            books_borrowed,
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics',
            error: error.message,
        });
    }
};

/**
 * @desc    Get additional analytics (optional, for future use)
 * @route   GET /api/stats/analytics
 * @access  Private/Admin
 */
export const getAnalytics = async (req, res) => {
    try {
        // Active transactions
        const activeTransactions = await Transaction.countDocuments({ status: 'Active' });

        // Overdue transactions
        const overdueTransactions = await Transaction.countDocuments({ status: 'Overdue' });

        // Top borrowed books
        const topBooks = await Transaction.aggregate([
            { $match: { status: { $in: ['Active', 'Returned', 'Overdue'] } } },
            { $group: { _id: '$book', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'books',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'bookDetails',
                },
            },
            { $unwind: '$bookDetails' },
            {
                $project: {
                    title: '$bookDetails.title',
                    author: '$bookDetails.author',
                    borrowCount: '$count',
                },
            },
        ]);

        // Category distribution
        const categoryStats = await Book.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);

        res.status(200).json({
            success: true,
            analytics: {
                activeTransactions,
                overdueTransactions,
                topBooks,
                categoryStats,
            },
        });
    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch analytics',
            error: error.message,
        });
    }
};
