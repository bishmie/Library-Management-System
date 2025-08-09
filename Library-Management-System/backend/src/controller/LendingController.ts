import { Request, Response, NextFunction } from 'express';
import { LendingModel } from '../model/Lending';
import { BookModel } from '../model/Book';
import { ReaderModel } from '../model/Reader';

//  helper function to format lending objects into LendingItem 
const formatLending = (l: any) => ({
  _id: l._id,
  readerId: l.readerId?._id,
  readerName: l.readerId?.name,
  bookId: l.bookId?._id,
  bookTitle: l.bookId?.title,
  lendDate: l.lendDate,
  dueDate: l.dueDate,
  returnDate: l.returnedDate || null,
  status: l.status === 'borrowed' ? 'active' : l.status,
});

// Create a new lending (borrow a book)
const createLending = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { readerId, bookId, dueDate } = req.body;

    const reader = await ReaderModel.findById(readerId);
    if (!reader) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Reader not found",
      });
    }

    const book = await BookModel.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Book not found",
      });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "No available copies of this book",
      });
    }

    const newLending = new LendingModel({
      readerId,
      bookId,
      lendDate: new Date(),
      dueDate: new Date(dueDate),
      status: "borrowed",
    });

    const savedLending = await newLending.save();
    await BookModel.findByIdAndUpdate(bookId, { $inc: { availableCopies: -1 } });

    const populated = await savedLending.populate([
      { path: "readerId", select: "name email membershipDate" },
      { path: "bookId", select: "title author" }
    ]);

    res.status(201).json({
      success: true,
      data: { lending: formatLending(populated) },
      message: "Book borrowed successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get all lendings with optional filtering by status (active, returned, overdue)
const getAllLendings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.query;
    const currentDate = new Date();
    let filter: any = {};
    let message = "Lendings fetched successfully";

    // Apply filters based on status query parameter
    if (status === 'active') {
      filter.status = "borrowed";
      message = "Active lendings fetched successfully";
    } else if (status === 'returned') {
      filter.status = "returned";
      message = "Returned books fetched successfully";
    } else if (status === 'overdue') {
      filter.status = "borrowed";
      filter.dueDate = { $lt: currentDate };
      message = "Overdue books fetched successfully";
    }

    const lendings = await LendingModel.find(filter).populate([
      { path: "readerId", select: "name email phone membershipDate" },
      { path: "bookId", select: "title author isbn" }
    ]);

    res.status(200).json({
      success: true,
      data: { lendings: lendings.map(formatLending) },
      message,
    });
  } catch (error) {
    next(error);
  }
};

// Get lendings by reader ID
const getLendingsByReaderId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { readerId } = req.params;

    const reader = await ReaderModel.findById(readerId);
    if (!reader) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Reader not found",
      });
    }

    const lendings = await LendingModel.find({ readerId }).populate([
      { path: "bookId", select: "title author isbn" },
      { path: "readerId", select: "name" }
    ]);

    res.status(200).json({
      success: true,
      data: { lendings: lendings.map(formatLending) },
      message: "Lendings fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get lendings by book ID
const getLendingsByBookId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookId } = req.params;

    const book = await BookModel.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Book not found",
      });
    }

    const lendings = await LendingModel.find({ bookId }).populate([
      { path: "readerId", select: "name email membershipDate" },
      { path: "bookId", select: "title" }
    ]);

    res.status(200).json({
      success: true,
      data: { lendings: lendings.map(formatLending) },
      message: "Lendings fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Mark a book as returned
const returnBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const lending = await LendingModel.findById(id).populate([
      { path: "readerId", select: "name" },
      { path: "bookId", select: "title" }
    ]);

    if (!lending) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Lending record not found",
      });
    }

    if (lending.status === "returned") {
      return res.status(400).json({
        success: false,
        data: { lending: formatLending(lending) },
        message: "Book already returned",
      });
    }

    lending.status = "returned";
    lending.returnedDate = new Date();
    await lending.save();

    await BookModel.findByIdAndUpdate(lending.bookId, { $inc: { availableCopies: 1 } });

    res.status(200).json({
      success: true,
      data: { lending: formatLending(lending) },
      message: "Book returned successfully",
    });
  } catch (error) {
    next(error);
  }
};




export {
  createLending,
  getAllLendings,
  getLendingsByReaderId,
  getLendingsByBookId,
  returnBook,
};
