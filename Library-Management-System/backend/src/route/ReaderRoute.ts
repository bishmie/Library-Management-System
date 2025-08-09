import { Router } from "express";
import { 
    getAllReaders,
    getReaderById,
    createReader,
    updateReader,
    deleteReader 
} from "../controller/ReaderController";
import authenticateToken from "../middleware/authenticateToken";

const readerRouter = Router();

// Public routes
readerRouter.get("/", getAllReaders);
readerRouter.get("/:id", getReaderById);

// Protected routes (require authentication)
readerRouter.post("/", authenticateToken, createReader);
readerRouter.put("/:id", authenticateToken, updateReader);
readerRouter.delete("/:id", authenticateToken, deleteReader);

export default readerRouter;
