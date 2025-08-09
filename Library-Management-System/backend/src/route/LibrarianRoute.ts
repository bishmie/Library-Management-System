import { Router } from "express";
import { registerLibrarian, loginLibrarian, getLibrarianProfile } from "../controller/LibrarianController";
import authenticateToken from "../middleware/authenticateToken";

const librarianRouter = Router();

// Public routes
librarianRouter.post("/register", registerLibrarian);
librarianRouter.post("/login", loginLibrarian);

// Protected routes (require authentication)
librarianRouter.get("/profile", authenticateToken, getLibrarianProfile);

export default librarianRouter;
