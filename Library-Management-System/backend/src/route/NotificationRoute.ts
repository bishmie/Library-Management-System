import { Router } from "express";
import { sendOverdueNotification } from "../controller/NotificationController";
import authenticateToken from "../middleware/authenticateToken";

const notificationRouter = Router();

// Protected route (requires authentication)
// Frontend always send readerId in the request body
notificationRouter.post("/overdue", authenticateToken, sendOverdueNotification);

export default notificationRouter;