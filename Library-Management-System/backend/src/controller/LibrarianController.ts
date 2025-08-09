
import { Request, Response, NextFunction } from 'express';
import { LibrarianModel } from "../model/Librarian";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Generate JWT token
const generateAuthToken = (librarianId: string) => {
    const token = jwt.sign(
        { librarianId },
        process.env.JWT_SECRET || "supersecretjwtkey",
        {
            expiresIn: "1h",
        }
    );
    return token;
};

// Register a new librarian
const registerLibrarian = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, password } = req.body;

        const existingLibrarian = await LibrarianModel.findOne({ email });
        if (existingLibrarian) {
            const error = new Error("Librarian with this email already exists.");
            (error as any).statusCode = 409;
            throw error;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newLibrarian = new LibrarianModel({
            name,
            email,
            password: hashedPassword,
        });

        await newLibrarian.save();

        const token = generateAuthToken(newLibrarian._id.toString());

        res.status(201).json({ message: "Librarian registered successfully.", librarian: newLibrarian, token });
    } catch (error) {
        next(error);
    }
};

// Login librarian
const loginLibrarian = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        const librarian = await LibrarianModel.findOne({ email });
        if (!librarian) {
            const error = new Error("Invalid credentials.");
            (error as any).statusCode = 401;
            throw error;
        }

        const isMatch = await bcrypt.compare(password, librarian.password);
        if (!isMatch) {
            const error = new Error("Invalid credentials.");
            (error as any).statusCode = 401;
            throw error;
        }

        const token = generateAuthToken(librarian._id.toString());

        res.status(200).json({ message: "Logged in successfully.", token, librarianId: librarian._id });
    } catch (error) {
        next(error);
    }
};

// Get librarian profile
const getLibrarianProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Access user from the request object which was set in authenticateToken middleware
        const librarianId = (req as any).user.librarianId;
        
        const librarian = await LibrarianModel.findById(librarianId).select('-password');
        if (!librarian) {
            const error = new Error("Librarian not found.");
            (error as any).statusCode = 404;
            throw error;
        }

        res.status(200).json({ message: "Profile retrieved successfully.", librarian });
    } catch (error) {
        next(error);
    }
};

export { registerLibrarian, loginLibrarian, getLibrarianProfile };