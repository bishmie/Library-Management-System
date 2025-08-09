import { Router } from 'express';
import { signup, login, getProfile } from '../controller/AuthController';
import authenticateToken from '../middleware/authenticateToken';

const authRouter = Router();

// Public routes
authRouter.post('/signup', signup);
authRouter.post('/login', login);

// Protected route (requires authentication)
authRouter.get('/profile', authenticateToken, getProfile);

export default authRouter;