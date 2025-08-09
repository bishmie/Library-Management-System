
// controller/notificationController.ts
import { Request, Response, NextFunction } from "express";
import { LendingModel } from "../model/Lending";
import { sendEmail, generateOverdueEmailContent } from "../utils/emailService";

const sendOverdueNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get readerId from request body
    const { readerId } = req.body;
    console.log("Request body:", req.body);

    if (!readerId) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Reader ID is required",
      });
    }
    // Process the readerId
    const currentDate = new Date();

    // Find overdue books for this reader
    const overdueBooks = await LendingModel.find({
      readerId,
      dueDate: { $lt: currentDate },
      status: "borrowed",
    }).populate("bookId", "title author")
      .populate("readerId", "name email");

    if (!overdueBooks || overdueBooks.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "No overdue books found for this reader",
      });
    }

    const books = overdueBooks.map(l => ({
      title: (l.bookId as any)?.title,
      author: (l.bookId as any)?.author,
      dueDate: l.dueDate,
    }));

    const reader = overdueBooks[0].readerId as any; // populated object
    const emailContent = generateOverdueEmailContent(reader.name, books);

    console.log("Email debug:", {
      to: reader.email,
      subject: "Library Notification: Overdue Books",
      booksCount: books.length
    });

    let emailSent = false;
    try {
      emailSent = await sendEmail({
      to: reader.email,
      subject: "Library Notification: Overdue Books",
      text: emailContent.text,
      html: emailContent.html,
    });
    } catch (error) {
      console.error("Error in email sending process:", error);
      emailSent = false;
    }

    return res.status(emailSent ? 200 : 500).json({
      success: emailSent,
      data: { reader, overdueBooks: books },
      message: emailSent
        ? `Notification sent to ${reader.name}`
        : "Failed to send email. Please check server logs for details.",
    });
  } catch (error) {
    next(error);
  }
};

export { sendOverdueNotification };