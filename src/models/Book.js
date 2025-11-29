import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please provide a book title'],
            trim: true,
            maxlength: [200, 'Title cannot be more than 200 characters'],
        },
        author: {
            type: String,
            required: [true, 'Please provide an author name'],
            trim: true,
            maxlength: [100, 'Author name cannot be more than 100 characters'],
        },
        category: {
            type: String,
            required: [true, 'Please provide a category'],
            trim: true,
            enum: {
                values: [
                    'Fiction',
                    'Non-Fiction',
                    'Science',
                    'Technology',
                    'History',
                    'Biography',
                    'Fantasy',
                    'Mystery',
                    'Romance',
                    'Thriller',
                    'Self-Help',
                    'Business',
                    'Programming',
                    'Art',
                    'Philosophy',
                    'Other',
                ],
                message: 'Please select a valid category',
            },
        },
        isbn: {
            type: String,
            required: [true, 'Please provide an ISBN'],
            unique: true,
            trim: true,
            match: [
                /^(?:\d{10}|\d{13})$/,
                'ISBN must be either 10 or 13 digits',
            ],
        },
        totalCopies: {
            type: Number,
            required: [true, 'Please provide total number of copies'],
            min: [1, 'Total copies must be at least 1'],
            default: 1,
        },
        availableCopies: {
            type: Number,
            required: true,
            min: [0, 'Available copies cannot be negative'],
            validate: {
                validator: function (value) {
                    return value <= this.totalCopies;
                },
                message: 'Available copies cannot exceed total copies',
            },
        },
        coverUrl: {
            type: String,
            default: '',
            trim: true,
        },
        rating: {
            type: Number,
            default: 0,
            min: [0, 'Rating cannot be less than 0'],
            max: [5, 'Rating cannot be more than 5'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'Description cannot be more than 1000 characters'],
            default: '',
        },
        publishedYear: {
            type: Number,
            min: [1000, 'Invalid publication year'],
            max: [new Date().getFullYear() + 1, 'Publication year cannot be in the future'],
        },
    },
    {
        timestamps: true,
    }
);

// Index for text search on title and author
bookSchema.index({ title: 'text', author: 'text' });

// Set availableCopies to totalCopies by default if not provided
bookSchema.pre('save', function (next) {
    if (this.isNew && this.availableCopies === undefined) {
        this.availableCopies = this.totalCopies;
    }
    next();
});

const Book = mongoose.model('Book', bookSchema);

export default Book;
