import { Request, Response, NextFunction } from 'express';
import { LibrarianModel } from '../model/Librarian';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Generate JWT token
const generateAuthToken = (librarianId: string) => {
    const token = jwt.sign(
        { librarianId },
        process.env.JWT_SECRET || 'supersecretjwtkey',
        {
            expiresIn: '1h',
        }
    );
    return token;
};

// Register a new librarian (signup)
const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, password } = req.body;

        // Check if librarian already exists
        const existingLibrarian = await LibrarianModel.findOne({ email });
        if (existingLibrarian) {
            const error = new Error('Librarian with this email already exists');
            (error as any).statusCode = 409;
            throw error;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new librarian
        const newLibrarian = new LibrarianModel({
            name,
            email,
            password: hashedPassword,
        });

        await newLibrarian.save();

        // Generate token
        const token = generateAuthToken(newLibrarian._id.toString());

        res.status(201).json({
            success: true,
            message: 'Librarian registered successfully',
            token,
            librarian: {
                id: newLibrarian._id,
                name: newLibrarian.name,
                email: newLibrarian.email
            }
        });
    } catch (error) {
        next(error);
    }
};

// Login librarian
const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        // Check if librarian exists
        const librarian = await LibrarianModel.findOne({ email });
        if (!librarian) {
            const error = new Error('Invalid credentials');
            (error as any).statusCode = 401;
            throw error;
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, librarian.password);
        if (!isPasswordValid) {
            const error = new Error('Invalid credentials');
            (error as any).statusCode = 401;
            throw error;
        }

        // Generate token
        const token = generateAuthToken(librarian._id.toString());

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            librarian: {
                id: librarian._id,
                name: librarian.name,
                email: librarian.email
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get librarian profile
const getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const librarianId = (req as any).user.librarianId;

        const librarian = await LibrarianModel.findById(librarianId).select('-password');
        if (!librarian) {
            const error = new Error('Librarian not found');
            (error as any).statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            librarian
        });
    } catch (error) {
        next(error);
    }
};

export { signup, login, getProfile };