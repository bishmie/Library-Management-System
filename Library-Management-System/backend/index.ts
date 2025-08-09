
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import cors from 'cors';
import express, { Application } from 'express';
import dotenv from 'dotenv';

import BookRoute from './src/route/BookRoute';
import ReaderRoute from './src/route/ReaderRoute';
import LendingRoute from './src/route/LendingRoute';
import LibrarianRoute from './src/route/LibrarianRoute';
import AuthRoute from './src/route/AuthRoute';
import NotificationRoute from './src/route/NotificationRoute';
import DashboardRoute from './src/route/DashboardRoute';
import errorHandler from './src/middleware/errorHandler';

dotenv.config();

const app: Application = express();
const PORT: number = Number(process.env.PORT);

// Middleware response ekak ewanna kalin corse setting handle krna nisa
app.use(cors());
app.use(bodyParser.json());

// DB
mongoose.connect('mongodb://127.0.0.1:27017/book_club')
    .then(() => console.log('Database connected!'))
    .catch((e) => console.error('MongoDB connection error:', e));

// Routes
app.use('/api/v1/books', BookRoute);
app.use('/api/v1/readers', ReaderRoute);
app.use('/api/v1/lendings', LendingRoute);
app.use('/api/v1/librarians', LibrarianRoute);
app.use('/api/v1/auth', AuthRoute);
app.use('/api/v1/notifications', NotificationRoute);
app.use('/api/v1/dashboard', DashboardRoute);

app.use( (req, res, next) => {
    
    console.log("incosming",req.method, req.url)
    LendingRoute(req, res, next);
});

// Error handling middleware
app.use(errorHandler);
app.use(express.json());

// Server
app.listen(PORT, () => {
    console.log(`Server up & running on port ${PORT}`);
});
