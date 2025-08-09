import { Router } from "express";
import { 
    getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook
 } from "../controller/BookController";
import authenticateToken from "../middleware/authenticateToken";

const bookRouter = Router();

// Public routes
bookRouter.get("/", getAllBooks);
bookRouter.get("/:id", getBookById);

// Protected routes (require authentication)
bookRouter.post("/", authenticateToken, createBook);
bookRouter.put("/:id", authenticateToken, updateBook);
bookRouter.delete("/:id", authenticateToken, deleteBook);

export default bookRouter;
