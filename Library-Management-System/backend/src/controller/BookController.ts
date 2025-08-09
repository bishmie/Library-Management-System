import { Request, Response, NextFunction } from "express";
import { BookModel } from "../model/Book";

// Get all books
const getAllBooks = async (req: Request, res: Response) => {
  try {
    const books = await BookModel.find();
    res.status(200).json({
      success: true,
      data: { books },
      message: "Books fetched successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: "Error fetching books",
      error,
    });
  }
};

// Get book by ID
const getBookById = async (req: Request, res: Response) => {
  try {
    const book = await BookModel.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Book not found",
      });
    }
    res.status(200).json({
      success: true,
      data: { book },
      message: "Book fetched successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: "Error fetching book",
      error,
    });
  }
};

// Create a new book
const createBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, author, isbn, genre, publishedYear, image, availableCopies } = req.body;

    // Check if book with ISBN already exists
    const existingBook = await BookModel.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Book with this ISBN already exists",
      });
    }

    const newBook = new BookModel({
      title,
      author,
      isbn,
      genre,
      publishedYear,
      image,
      availableCopies,
    });

    await newBook.save();

    res.status(201).json({
      success: true,
      data: { book: newBook },
      message: "Book created successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Update a book
const updateBook = async (req: Request, res: Response) => {
  try {
    const updatedBook = await BookModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedBook) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Book not found",
      });
    }
    res.status(200).json({
      success: true,
      data: { book: updatedBook },
      message: "Book updated successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      data: null,
      message: "Error updating book",
      error,
    });
  }
};

// Delete a book
const deleteBook = async (req: Request, res: Response) => {
  try {
    const deletedBook = await BookModel.findByIdAndDelete(req.params.id);
    if (!deletedBook) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Book not found",
      });
    }
    res.status(200).json({
      success: true,
      data: { book: deletedBook },
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      data: null,
      message: "Error deleting book",
      error,
    });
  }
};

export { getAllBooks, getBookById, createBook, updateBook, deleteBook };
