import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Book from '../models/Book.js';
import Transaction from '../models/Transaction.js';

// Load environment variables
dotenv.config();

/**
 * Sample Books Data
 */
const books = [
    {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        category: 'Fiction',
        isbn: '9780743273565',
        totalCopies: 5,
        rating: 4.5,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg',
        description: 'A classic American novel set in the Jazz Age.',
        publishedYear: 1925,
    },
    {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        category: 'Fiction',
        isbn: '9780061120084',
        totalCopies: 4,
        rating: 4.8,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
        description: 'A gripping tale of racial injustice and childhood innocence.',
        publishedYear: 1960,
    },
    {
        title: '1984',
        author: 'George Orwell',
        category: 'Fiction',
        isbn: '9780451524935',
        totalCopies: 6,
        rating: 4.7,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
        description: 'A dystopian social science fiction novel.',
        publishedYear: 1949,
    },
    {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        category: 'Romance',
        isbn: '9780141439518',
        totalCopies: 3,
        rating: 4.6,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg',
        description: 'A romantic novel of manners.',
        publishedYear: 1813,
    },
    {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        category: 'Fiction',
        isbn: '9780316769174',
        totalCopies: 4,
        rating: 4.2,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780316769174-L.jpg',
        description: 'A story about teenage rebellion and alienation.',
        publishedYear: 1951,
    },
    {
        title: 'Harry Potter and the Sorcerer\'s Stone',
        author: 'J.K. Rowling',
        category: 'Fantasy',
        isbn: '9780590353427',
        totalCopies: 8,
        rating: 4.9,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg',
        description: 'The magical beginning of Harry Potter\'s journey.',
        publishedYear: 1997,
    },
    {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        category: 'Fantasy',
        isbn: '9780547928227',
        totalCopies: 5,
        rating: 4.7,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
        description: 'A fantasy adventure about Bilbo Baggins.',
        publishedYear: 1937,
    },
    {
        title: 'Sapiens: A Brief History of Humankind',
        author: 'Yuval Noah Harari',
        category: 'History',
        isbn: '9780062316097',
        totalCopies: 4,
        rating: 4.6,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
        description: 'An exploration of human history from the Stone Age to modern times.',
        publishedYear: 2011,
    },
    {
        title: 'Educated',
        author: 'Tara Westover',
        category: 'Biography',
        isbn: '9780399590504',
        totalCopies: 3,
        rating: 4.7,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg',
        description: 'A memoir about a woman who grows up in a strict environment.',
        publishedYear: 2018,
    },
    {
        title: 'The Da Vinci Code',
        author: 'Dan Brown',
        category: 'Mystery',
        isbn: '9780307474278',
        totalCopies: 5,
        rating: 4.3,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780307474278-L.jpg',
        description: 'A mystery thriller involving secret societies.',
        publishedYear: 2003,
    },
    {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        category: 'Programming',
        isbn: '9780132350884',
        totalCopies: 6,
        rating: 4.8,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',
        description: 'A handbook of agile software craftsmanship.',
        publishedYear: 2008,
    },
    {
        title: 'The Pragmatic Programmer',
        author: 'Andrew Hunt',
        category: 'Programming',
        isbn: '9780135957059',
        totalCopies: 4,
        rating: 4.7,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg',
        description: 'Your journey to mastery in software development.',
        publishedYear: 1999,
    },
    {
        title: 'Thinking, Fast and Slow',
        author: 'Daniel Kahneman',
        category: 'Science',
        isbn: '9780374533557',
        totalCopies: 3,
        rating: 4.5,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg',
        description: 'A groundbreaking tour of the mind.',
        publishedYear: 2011,
    },
    {
        title: 'The Lean Startup',
        author: 'Eric Ries',
        category: 'Business',
        isbn: '9780307887894',
        totalCopies: 5,
        rating: 4.4,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780307887894-L.jpg',
        description: 'How today\'s entrepreneurs use continuous innovation.',
        publishedYear: 2011,
    },
    {
        title: 'Atomic Habits',
        author: 'James Clear',
        category: 'Self-Help',
        isbn: '9780735211292',
        totalCopies: 7,
        rating: 4.8,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
        description: 'An easy and proven way to build good habits.',
        publishedYear: 2018,
    },
    {
        title: 'The 7 Habits of Highly Effective People',
        author: 'Stephen Covey',
        category: 'Self-Help',
        isbn: '9781982137274',
        totalCopies: 4,
        rating: 4.6,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9781982137274-L.jpg',
        description: 'Powerful lessons in personal change.',
        publishedYear: 1989,
    },
    {
        title: 'A Brief History of Time',
        author: 'Stephen Hawking',
        category: 'Science',
        isbn: '9780553380163',
        totalCopies: 3,
        rating: 4.4,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg',
        description: 'From the Big Bang to Black Holes.',
        publishedYear: 1988,
    },
    {
        title: 'The Art of War',
        author: 'Sun Tzu',
        category: 'Philosophy',
        isbn: '9781599869773',
        totalCopies: 4,
        rating: 4.3,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9781599869773-L.jpg',
        description: 'Ancient Chinese military treatise.',
        publishedYear: 2005,
    },
    {
        title: 'The Alchemist',
        author: 'Paulo Coelho',
        category: 'Fiction',
        isbn: '9780062315007',
        totalCopies: 6,
        rating: 4.7,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg',
        description: 'A magical fable about following your dreams.',
        publishedYear: 1988,
    },
    {
        title: 'Gone Girl',
        author: 'Gillian Flynn',
        category: 'Thriller',
        isbn: '9780307588371',
        totalCopies: 5,
        rating: 4.5,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780307588371-L.jpg',
        description: 'A psychological thriller about a missing wife.',
        publishedYear: 2012,
    },
    {
        title: 'The Girl with the Dragon Tattoo',
        author: 'Stieg Larsson',
        category: 'Mystery',
        isbn: '9780307454546',
        totalCopies: 4,
        rating: 4.6,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780307454546-L.jpg',
        description: 'A gripping mystery thriller.',
        publishedYear: 2005,
    },
    {
        title: 'The Design of Everyday Things',
        author: 'Don Norman',
        category: 'Art',
        isbn: '9780465050659',
        totalCopies: 3,
        rating: 4.5,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780465050659-L.jpg',
        description: 'How to design user-friendly products.',
        publishedYear: 1988,
    },
    {
        title: 'Steve Jobs',
        author: 'Walter Isaacson',
        category: 'Biography',
        isbn: '9781451648539',
        totalCopies: 4,
        rating: 4.6,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9781451648539-L.jpg',
        description: 'The exclusive biography of Steve Jobs.',
        publishedYear: 2011,
    },
    {
        title: 'Good to Great',
        author: 'Jim Collins',
        category: 'Business',
        isbn: '9780066620992',
        totalCopies: 3,
        rating: 4.4,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780066620992-L.jpg',
        description: 'Why some companies make the leap and others don\'t.',
        publishedYear: 2001,
    },
    {
        title: 'The Code Breaker',
        author: 'Walter Isaacson',
        category: 'Biography',
        isbn: '9781982115852',
        totalCopies: 2,
        rating: 4.7,
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9781982115852-L.jpg',
        description: 'Jennifer Doudna, Gene Editing, and the Future of the Human Race.',
        publishedYear: 2021,
    },
];

/**
 * Seed Database
 */
const seedDatabase = async () => {
    try {
        // Connect to database
        await connectDB();

        console.log('🗑️  Clearing existing data...');

        // Clear existing data
        await User.deleteMany({});
        await Book.deleteMany({});
        await Transaction.deleteMany({});

        console.log('✅ Existing data cleared');

        // Create admin user
        console.log('👤 Creating admin user...');
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@library.com',
            password: 'password123',
            role: 'admin',
        });
        console.log(`✅ Admin created: ${admin.email}`);

        // Create student user
        console.log('👤 Creating student user...');
        const student = await User.create({
            name: 'Student User',
            email: 'user@library.com',
            password: 'password123',
            role: 'student',
        });
        console.log(`✅ Student created: ${student.email}`);

        // Create books
        console.log(`📚 Creating ${books.length} books...`);
        const booksWithAvailableCopies = books.map(book => ({
            ...book,
            availableCopies: book.totalCopies
        }));
        const createdBooks = await Book.insertMany(booksWithAvailableCopies);
        console.log(`✅ ${createdBooks.length} books created`);

        console.log('\n═══════════════════════════════════════════');
        console.log('🎉 Database seeded successfully!');
        console.log('═══════════════════════════════════════════');
        console.log('\n📋 Login Credentials:');
        console.log('\nAdmin:');
        console.log('  Email: admin@library.com');
        console.log('  Password: password123');
        console.log('\nStudent:');
        console.log('  Email: user@library.com');
        console.log('  Password: password123');
        console.log('\n═══════════════════════════════════════════\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

// Run seeder
seedDatabase();
