import { Router } from "express";
import {
    createLending,
    getAllLendings,
    getLendingsByReaderId,
    getLendingsByBookId,
    returnBook
} from "../controller/LendingController";
import authenticateToken from "../middleware/authenticateToken";

const lendingRouter = Router();

// Lending routes (all protected with authentication)
lendingRouter.post("/", authenticateToken, createLending);
lendingRouter.get("/", authenticateToken, getAllLendings);
lendingRouter.get("/reader/:readerId", authenticateToken, getLendingsByReaderId);
lendingRouter.get("/book/:bookId", authenticateToken, getLendingsByBookId);
lendingRouter.put("/:id/return", authenticateToken, returnBook);

// Note: Recent lendings route moved to dashboard controller

export default lendingRouter;
