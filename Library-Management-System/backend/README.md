# Library Management System API

This is the backend API for a Library Management System that allows librarians to manage books, readers, and lending transactions.

## Features

1. **Reader Management**
   - List all readers
   - Add new reader
   - Edit reader info
   - Delete reader

2. **Book Management**
   - List all books
   - Add new book
   - Edit book info
   - Remove book

3. **Lending Management**
   - Lend a book to a reader
   - View all lending transactions
   - View lending history by reader
   - View lending history by book
   - Mark a book as returned

4. **Overdue Management**
   - Get list of overdue books and readers

5. **Notification System**
   - Send email notifications to readers with overdue books
   - Customizable email templates for notifications

6. **Authentication System**
   - Register librarian
   - Login and return JWT
   - View librarian profile

## API Endpoints

### Authentication

- `POST /api/v1/auth/signup` - Register a new librarian
- `POST /api/v1/auth/login` - Login and get JWT token
- `GET /api/v1/auth/profile` - Get librarian profile (requires authentication)

### Readers

- `GET /api/v1/readers` - Get all readers
- `GET /api/v1/readers/:id` - Get reader by ID
- `POST /api/v1/readers` - Create a new reader (requires authentication)
- `PUT /api/v1/readers/:id` - Update reader (requires authentication)
- `DELETE /api/v1/readers/:id` - Delete reader (requires authentication)

### Books

- `GET /api/v1/books` - Get all books
- `GET /api/v1/books/:id` - Get book by ID
- `POST /api/v1/books` - Create a new book (requires authentication)
- `PUT /api/v1/books/:id` - Update book (requires authentication)
- `DELETE /api/v1/books/:id` - Delete book (requires authentication)

### Lendings

- `POST /api/v1/lendings` - Create a new lending (requires authentication)
- `GET /api/v1/lendings` - Get all lendings (requires authentication)
- `GET /api/v1/lendings/reader/:readerId` - Get lendings by reader ID (requires authentication)
- `GET /api/v1/lendings/book/:bookId` - Get lendings by book ID (requires authentication)
- `PUT /api/v1/lendings/:id/return` - Mark a book as returned (requires authentication)

### Overdue

- `GET /api/v1/overdue` - Get all overdue books (requires authentication)

### Notifications

- `POST /api/v1/notifications/send` - Send notifications to readers with overdue books (requires authentication)

## Setup and Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a `.env` file with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/library_management
   JWT_SECRET=your_jwt_secret
   NODE_ENV=development
   
   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

4. Start the development server: `npm run dev`

## Technologies Used

- Node.js
- Express.js
- TypeScript
- MongoDB with Mongoose
- JWT for authentication
- Nodemailer for email notifications