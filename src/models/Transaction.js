import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Transaction must be associated with a user'],
        },
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Book',
            required: [true, 'Transaction must be associated with a book'],
        },
        issueDate: {
            type: Date,
            default: Date.now,
            required: true,
        },
        dueDate: {
            type: Date,
        },
        returnDate: {
            type: Date,
            default: null,
        },
        status: {
            type: String,
            enum: {
                values: ['Active', 'Returned', 'Overdue'],
                message: 'Status must be Active, Returned, or Overdue',
            },
            default: 'Active',
        },
        fine: {
            type: Number,
            default: 0,
            min: [0, 'Fine cannot be negative'],
        },
    },
    {
        timestamps: true,
    }
);

// Index for faster lookups
transactionSchema.index({ user: 1, book: 1 });
transactionSchema.index({ status: 1 });

// Set default due date to 14 days from issue date if not provided
transactionSchema.pre('save', function (next) {
    if (this.isNew && !this.dueDate) {
        const dueDate = new Date(this.issueDate);
        dueDate.setDate(dueDate.getDate() + 14); // 14 days loan period
        this.dueDate = dueDate;
    }
    next();
});

// Method to check if transaction is overdue
transactionSchema.methods.checkOverdue = function () {
    if (this.status === 'Active' && new Date() > this.dueDate) {
        this.status = 'Overdue';

        // Calculate fine: $1 per day overdue
        const daysOverdue = Math.floor((new Date() - this.dueDate) / (1000 * 60 * 60 * 24));
        this.fine = daysOverdue * 1;
    }
    return this.status === 'Overdue';
};

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
