import User from '../models/User.js';
import Book from '../models/Book.js';
import Transaction from '../models/Transaction.js';

/**
 * @desc    Get AI-powered book recommendations for current user
 * @route   GET /api/recommendations/me
 * @access  Private (requires authentication)
 */
export const getRecommendations = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get user's borrow history
        const userTransactions = await Transaction.find({ user: userId })
            .populate('book')
            .exec();

        // If user has no history, recommend top-rated books
        if (!userTransactions || userTransactions.length === 0) {
            const topRatedBooks = await Book.find()
                .sort({ rating: -1 })
                .limit(5);

            return res.status(200).json({
                success: true,
                count: topRatedBooks.length,
                recommendations: topRatedBooks,
                reason: 'Top rated books (no borrowing history)',
            });
        }

        // Extract categories and authors from user's history
        const borrowedBooks = userTransactions.map((t) => t.book).filter(Boolean);
        const borrowedBookIds = borrowedBooks.map((b) => b._id);

        // Count categories and authors
        const categoryCount = {};
        const authorCount = {};

        borrowedBooks.forEach((book) => {
            // Count categories
            if (book.category) {
                categoryCount[book.category] = (categoryCount[book.category] || 0) + 1;
            }
            // Count authors
            if (book.author) {
                authorCount[book.author] = (authorCount[book.author] || 0) + 1;
            }
        });

        // Get top 2 categories
        const topCategories = Object.entries(categoryCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map((entry) => entry[0]);

        // Get top 2 authors
        const topAuthors = Object.entries(authorCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map((entry) => entry[0]);

        // Build recommendation query
        const recommendationQuery = {
            _id: { $nin: borrowedBookIds }, // Exclude already borrowed books
            $or: [],
        };

        // Add category matches
        if (topCategories.length > 0) {
            recommendationQuery.$or.push({ category: { $in: topCategories } });
        }

        // Add author matches
        if (topAuthors.length > 0) {
            recommendationQuery.$or.push({ author: { $in: topAuthors } });
        }

        // If no categories or authors found, fallback to top-rated
        if (recommendationQuery.$or.length === 0) {
            const topRatedBooks = await Book.find({
                _id: { $nin: borrowedBookIds },
            })
                .sort({ rating: -1 })
                .limit(5);

            return res.status(200).json({
                success: true,
                count: topRatedBooks.length,
                recommendations: topRatedBooks,
                reason: 'Top rated books',
            });
        }

        // Get recommendations sorted by rating
        const recommendations = await Book.find(recommendationQuery)
            .sort({ rating: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            count: recommendations.length,
            recommendations,
            reason: `Based on your interest in ${topCategories.join(', ')} and authors like ${topAuthors.join(', ')}`,
        });
    } catch (error) {
        console.error('Get recommendations error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch recommendations',
            error: error.message,
        });
    }
};
