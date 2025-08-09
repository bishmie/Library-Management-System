import { Request, Response, NextFunction } from "express";
import { BookModel } from "../model/Book";
import { LendingModel } from "../model/Lending";
import { ReaderModel } from "../model/Reader";

// Get dashboard stats
const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalBooks, totalReaders, activeLendings, overdueBooks] = await Promise.all([
      BookModel.countDocuments(),
      ReaderModel.countDocuments(),
      LendingModel.countDocuments({ status: "borrowed" }),
      LendingModel.countDocuments({ status: "borrowed", dueDate: { $lt: new Date() } }),
    ]);

    res.status(200).json({

      success: true,
      data: {
        totalBooks,
        totalReaders,
        activeLendings,
        overdueBooks,
      },
      message: "Dashboard stats fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get recent lendings (sorted by lendDate desc, limited by query param)
const getRecentLendings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;

    const lendings = await LendingModel.find()
      .sort({ lendDate: -1 })   // newest first
      .limit(limit)
      .populate([
        { path: "readerId", select: "name email membershipDate" },
        { path: "bookId", select: "title author" }
      ]);

    res.status(200).json({
      success: true,
      data: { lendings: lendings.map(formatLending) },
      message: "Recent lendings fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to format lending objects into LendingItem 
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

export { getDashboardStats, getRecentLendings };
