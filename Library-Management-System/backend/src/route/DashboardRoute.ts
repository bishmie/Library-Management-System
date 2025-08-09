import { Router } from "express";
import { getDashboardStats, getRecentLendings } from "../controller/DashboardController";
import authenticateToken from "../middleware/authenticateToken";

const dashboardRouter = Router();

// Dashboard routes (protected with authentication)
dashboardRouter.get("/stats", authenticateToken, getDashboardStats);
dashboardRouter.get("/recent-lendings", authenticateToken, getRecentLendings);

export default dashboardRouter;